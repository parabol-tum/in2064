// Run after building the preview with PUBLIC_TUTOR_API=https://worker.invalid.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { addMonths } from "../src/access.ts";
const dir = process.env.PREVIEW_WORKER || fileURLToPath(new URL("../",import.meta.url));
const preview = spawn(process.execPath,["--experimental-strip-types","preview.mjs"],{cwd:dir,windowsHide:true});
preview.stderr.pipe(process.stderr);
let browser;
try {
  await Promise.race([once(preview.stdout,"data"),once(preview,"exit").then(()=>{throw Error("preview failed")})]);
  browser = await chromium.launch(process.env.BROWSER_PATH ? {executablePath:process.env.BROWSER_PATH} : {channel:"msedge"});
  const page = await browser.newPage({viewport:{width:390,height:844},bypassCSP:true});
  const errors = [];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(8000);
  const home = "http://127.0.0.1:4788/in2064/";
  // Keep even the embedded checkout test offline.
  await page.route("**/*",route=>route.request().url().startsWith(home.slice(0,-7)) ? route.continue() : route.abort());
  const shot = async name => {
    if (process.env.SCREEN_DIR) await page.screenshot({path:resolve(process.env.SCREEN_DIR,name+".png")});
  };
  const ask = async text=>{
    await page.locator(".ai-input").fill(text);
    await page.locator(".ai-send").click();
  };
  const checkPreview = async panel => {
    const labels = panel.locator("fieldset label");
    assert.equal(await labels.count(),2);
    assert.match(await labels.first().innerText(),/€4\.99/);
    assert.match(await labels.last().innerText(),/€19\.99/);
    assert.equal(await labels.last().locator("s").innerText(),"€29.94");
    const saving = labels.last().locator(".saving");
    assert.equal(await saving.innerText(),"Save 33% vs 6 monthly passes");
    assert.equal(await saving.evaluate(e=>getComputedStyle(e).color),"rgb(181, 34, 48)");
    assert.doesNotMatch(await panel.innerText(),/€(9|29)\.99/);
    assert.ok(await panel.evaluate(p=>p.scrollWidth===p.clientWidth));
    await labels.last().click();
    assert.match(await panel.locator(".pay").innerText(),/€19\.99/);
    await labels.first().click();
    assert.match(await panel.locator(".pay").innerText(),/€4\.99/);
  };
  const payDemo = async (tab,panel,months,cents) => {
    const start=Date.now();
    const receipt=tab.waitForResponse(r=>r.url().endsWith("/local/checkout"));
    const status=tab.waitForResponse(r=>r.url().endsWith("/local/access"));
    await panel.getByText(/Simulate payment/).click();
    const receiptBody=await (await receipt).json();
    assert.equal(receiptBody.demoCents,cents);
    const {until}=await (await status).json();
    assert.ok(until >= addMonths(start,months) && until <= addMonths(Date.now(),months));
  };
  const dialog=page.locator("dialog.offer[open]");
  await page.goto(home+"pass/");
  await page.locator(".page .pay").filter({hasText:"Simulate"}).waitFor();
  const reject = page.locator("[data-consent-reject]:visible").first();
  if(await reject.count()) await reject.click();
  const plans=page.locator(".page.offer");
  await checkPreview(plans);
  await page.setViewportSize({width:1200,height:940});
  await checkPreview(plans);
  await plans.locator("fieldset label").last().click();
  await shot("Ask-AI-pass");
  await page.setViewportSize({width:390,height:844});
  await page.goto(home);
  await page.locator(".ai-drawer.open").waitFor();
  await ask("Explain ridge regularisation");
  await page.getByText(/This is a sample answer/).waitFor();
  await page.reload();
  await page.locator(".ai-drawer.open").waitFor();
  await ask("Which term changes?");
  await dialog.waitFor();
  await checkPreview(dialog);
  assert.ok(await dialog.evaluate(d=>d.scrollWidth===d.clientWidth));
  await shot("Ask-AI-preview");
  const share = dialog.getByText("Copy invite link");
  await share.click();
  const link = await dialog.getByLabel("Invitation link").inputValue();
  assert.ok(link.startsWith(home+"#invite="));
  await dialog.getByText("Check reward").click();
  await dialog.getByText(/Waiting for a new/).waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"hidden"});
  assert.equal(await page.locator(".ai-input").inputValue(),"Which term changes?");
  await page.getByText("View plans").click();
  await dialog.getByText("Copy invite link").click();
  const friend=await browser.newPage({viewport:{width:390,height:844}});
  friend.setDefaultTimeout(8000);
  await friend.route("**/*",r=>r.request().url().startsWith(home.slice(0,-7))?r.continue():r.abort());
  await friend.goto(link);
  await friend.getByText("Confirm invitation",{exact:true}).waitFor();
  await friend.reload();
  await friend.getByText("Confirm invitation",{exact:true}).click();
  await friend.getByText("Invitation confirmed",{exact:true}).waitFor();
  // The second local account can test a six-month purchase independently.
  await friend.getByText("Explore the course",{exact:true}).click();
  await friend.locator(".ai-fab").click();
  await friend.getByText("View plans").click();
  const friendDialog=friend.locator("dialog.offer[open]");
  await friendDialog.locator("fieldset label").last().click();
  await payDemo(friend,friendDialog,6,1999);
  await friendDialog.waitFor({state:"hidden"});
  await friend.close();
  await page.bringToFront();
  if (await dialog.isVisible()) await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  await dialog.waitFor({state:"hidden"});
  await page.locator(".access-line").getByText(/4 of 5 left/).waitFor();
  assert.equal(await page.locator(".ai-input").inputValue(),"Which term changes?");
  await shot("Ask-AI-referral");
  await page.getByText("View plans").click();
  assert.equal(await dialog.getByText("Copy invite link").count(),0);
  console.log("PASS link copy alone does not grant, second user confirms, sender gets four more");
  await payDemo(page,dialog,1,499);
  console.log("PASS local prices, comparison, two isolated purchases and expiry dates");
  await dialog.waitFor({state:"hidden"});
  await page.locator(".access-line").getByText(/19 left/).waitFor();
  assert.equal(await page.locator(".ai-input").inputValue(),"Which term changes?");
  await page.locator(".ai-send").click();
  await page.getByText(/Pass active/).waitFor();
  await shot("Ask-AI-active");
  await page.setViewportSize({width:1200,height:880});
  await page.goto(home+"pass/");
  await page.getByText("Your pass is active").waitFor();
  console.log("PASS free quota, reload, mobile offer, preserved draft, verified unlock and new page");
  let paid=false, checks=0;
  const state=()=>({until:paid?Date.now()+86400000:0,trialUsed:1,trialLimit:1,inviteCode:"abc".padEnd(32,"f"),billing:true,sandbox:true,answers:1,passLimit:20});
  await page.route("**/local/**",route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==="/local/checkout"){
      assert.equal(route.request().postDataJSON().plan,"semester");
      return route.fulfill({json:{url:"https://sandbox.polar.sh/checkout/example"}});
    }
    if(path==="/local/access"){
      checks++;
      return route.fulfill({json:state()});
    }
    if(paid)return route.fulfill({json:{...state(),answer:"Paid answer"}});
    return route.fulfill({status:402,json:{...state(),error:"trial_limit"}});
  });
  await page.route("https://sandbox.polar.sh/**",route=>route.fulfill({contentType:"text/html",
    body:`<script>function post(event){parent.postMessage({type:"POLAR_CHECKOUT",event,redirect:true,successURL:"https://bad.invalid/"},"*")}post("loaded")</script>
          <button onclick="post('close')">Cancel</button>
          <button onclick="post('confirmed');post('success')">Complete</button>`}));
  await page.reload();
  await page.locator(".page .pay").filter({hasText:"Test checkout"}).waitFor();
  await page.goto(home);
  await page.locator(".ai-drawer.open").waitFor();
  await ask("Try again");
  await dialog.locator("label").last().click();
  await dialog.locator(".pay").click();
  const frame=page.frameLocator('iframe[src*="sandbox.polar.sh"]');
  await frame.getByText("Cancel").click();
  await dialog.waitFor();
  await dialog.locator(".pay").click();
  const before=checks;
  await frame.getByText("Complete").click();
  await dialog.getByText(/Confirming payment/).waitFor();
  await page.waitForTimeout(350);
  assert.ok(checks>before);
  assert.ok(await dialog.isVisible());
  assert.equal(await dialog.locator(".pay").count(),0);
  paid=true;
  await dialog.waitFor({state:"hidden"});
  assert.equal(page.url(),home);
  assert.equal(await page.locator(".ai-input").inputValue(),"Try again");
  await page.locator(".ai-send").click();
  await page.getByText("Paid answer").waitFor();
  console.log("PASS embedded Polar SDK mock, cancellation, unverified event refused, delayed order activates, no redirect");
  if (!process.env.PREVIEW_WORKER) {
    await import("./skills.mjs").then(({checkSkills}) => checkSkills(page,home));
  }
  assert.deepEqual(errors,[]);
} finally {
  if(browser) await browser.close();
  preview.kill();
}
