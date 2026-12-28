import assert from "node:assert/strict";

export async function checkSkills(page,home) {
  const requests=[];
  const capture = (route, streaming) => {
    const body=route.request().postDataJSON();
    requests.push(body);
    const answer="Use $2\\lambda w$ here.";
    if (streaming) return route.fulfill({contentType:"text/event-stream",headers:{"Access-Control-Allow-Origin":"*"},
      body:'data: '+JSON.stringify({choices:[{delta:{content:answer}}]})+'\n\ndata: [DONE]\n\n'});
    return route.fulfill({json:{used:true,until:Date.now()+86400000,answers:1,passLimit:20,answer}});
  };
  await page.route("**/local/ask",route=>capture(route,false));
  await page.route("**/stream-test",route=>capture(route,true));
  await page.addInitScript(()=>{
    localStorage.setItem("tum-in2064-ml-study-v1",JSON.stringify({version:1,reviewed:{"pred-linreg-aon":1},
      wrongBook:{"ex04-p03-inclass-companion":true},srs:{},notes:{"pred-linreg-aon":"note_canary",other:"irrelevant_canary"}}));
  });
  const close=()=>page.locator('.ai-head [aria-label="Close"]').click();
  const send=async (locator)=>{
    const start=requests.length;
    await locator.click();
    await page.locator(".msg.assistant .katex").last().waitFor();
    await page.locator(".thinking-bar").waitFor({state:"hidden"});
    assert.equal(requests.length,start+1);
    const ms=requests.at(-1).messages;
    return [ms[0].content,ms.at(-1).content];
  };
  await page.goto(home+"chapters/ch03-linreg/");
  await page.locator('astro-island:not([ssr]) .ai-fab').waitFor();
  await page.locator('[role="tab"][data-tab="practice"]').click();
  const mc=page.locator("#pred-linreg-aon");
  await mc.locator(".aon-opt").first().click();
  await mc.locator(".ai-q-btn").click();
  const chips=page.locator(".focus-chips");
  const [hint,hintText]=await send(chips.getByText(/Step-1/));
  for(const item of ["HINT MODE","pred-linreg-aon","Option 1","Why:","All-or-Nothing selection","Practice solution steps",
      "Extracted Givens","Linked Formulas","Known TUM Exam Traps","Watch out","F3.","Wrong Book IDs (1)","Reviewed problem IDs (1)"]) {
    assert.ok(hint.includes(item),"missing "+item);
  }
  assert.match(hintText,/hint/);
  assert.doesNotMatch(hint,/note_canary/);
  const settings=page.locator(".ai-head").getByText("Settings");
  await settings.click();
  await page.locator(".lang-toggle input").first().check();
  await page.locator(".lang-toggle input").last().check();
  await page.locator(".set-save").click();
  const [traps,trapText]=await send(chips.getByText("Check my traps"));
  assert.match(traps,/note_canary/);
  assert.doesNotMatch(traps,/irrelevant_canary/);
  assert.match(traps,/中文点拨/);
  assert.equal(requests.at(-1).bilingual,true);
  assert.match(trapText,/current attempt/);
  assert.match((await send(chips.getByText("Full solution steps")))[0],/FULL SOLUTION MODE/);
  assert.match((await send(chips.getByText(/twist/)))[1],/changed numbers/);
  console.log("PASS question, four actions, options, linked formulas, progress, opt-in notes and bilingual instructions");
  await close();
  const numeric=page.locator("#ex04-p03-inclass-companion");
  await numeric.locator(".num-input").first().fill("99999");
  await numeric.locator(".num-input").first().press("Enter");
  await numeric.locator(".ai-q-btn").click();
  const [attempt]=await send(chips.getByText("Check my traps"));
  assert.match(attempt,/99999.*wrong/);
  assert.doesNotMatch(attempt,/note_canary/);
  const file=await page.evaluate(()=>{
    const c=document.createElement("canvas");c.width=2000;c.height=1000;
    const ctx=c.getContext("2d");ctx.fillStyle="white";ctx.fillRect(0,0,2000,1000);
    ctx.fillStyle="black";ctx.fillText("test",20,20);
    return c.toDataURL().split(",")[1];
  });
  const submit=page.locator(".ai-send");
  await page.locator(".ai-composer input[type=file]").setInputFiles({name:"test.png",mimeType:"image/png",buffer:Buffer.from(file,"base64")});
  const img=page.locator(".att-thumb");
  await img.waitFor();
  assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth}),1400);
  const [photoCtx,photo]=await send(submit);
  assert.match(photoCtx,/FULL SOLUTION MODE/);
  assert.equal(requests.at(-1).mode,"full");
  assert.match(photo[0].text,/handwritten/);
  assert.match(photo[1].image_url.url,/^data:image\/jpeg;base64,/);
  await page.locator(".ai-input").evaluate((el,b64)=>{
    const dt=new DataTransfer();
    dt.items.add(new File([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],"note.png",{type:"image/png"}));
    el.dispatchEvent(new ClipboardEvent("paste",{clipboardData:dt,bubbles:true,cancelable:true}));
  },file);
  await img.waitFor();
  assert.match((await send(submit))[1][1].image_url.url,/^data:image\/jpeg;base64,/);
  console.log("PASS incorrect numeric input, photo upload, clipboard paste, compression, image body");
  await close();
  await numeric.locator(".q-title").evaluate(el=>{
    const r=document.createRange();r.selectNodeContents(el);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(r);
    el.dispatchEvent(new MouseEvent("mouseup",{bubbles:true}));
  });
  await page.locator(".sel-pill").click();
  assert.match((await send(submit))[1],/Regarding this excerpt/);
  assert.equal(await page.locator(".focus-box").count(),0);
  const fresh=page.locator('.ai-head [title="New conversation"]');
  for (const [i,pattern] of [/geometric/,/3 problems/,/ASCII/,/top 5 traps/].entries()){
    await fresh.click();
    const [context,text]=await send(page.locator(".skill-btn").nth(i));
    assert.match(text,pattern);
    assert.match(context,/Module Problems Index/);
  }
  console.log("PASS quote and four chapter skills, practice index, math rendering");
  await page.goto(home+"review/");
  await page.locator("astro-island:not([ssr]) .ai-fab").waitFor();
  await page.locator(".fc-ai-btn").click();
  assert.match((await send(chips.getByText(/Step-1/)))[0],/active recall/);
  await settings.click();
  await page.getByText("My own key / Ollama").click();
  for (const provider of ["Gemini","DeepSeek","Qwen","OpenRouter","Ollama","Custom"]) {
    assert.ok(await page.locator(".preset-pills .p-pill").filter({hasText:provider}).count());
  }
  await page.locator(".p-pill").filter({hasText:"Ollama (Local)"}).click();
  await page.locator('.ai-settings input[type="url"]').fill(home+"stream-test");
  await page.locator(".set-save").click();
  await send(chips.getByText(/Step-1/));
  assert.equal(requests.at(-1).stream,true);
  console.log("PASS review card, provider controls and simulated own-endpoint SSE with KaTeX");
}
