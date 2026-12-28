import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { generateKeyPair, SignJWT } from "jose";
import { handle, verify } from "../src/index.ts";
import { addMonths, studyDay } from "../src/access.ts";

const env = {
  SITE_ORIGIN:"https://site.invalid", FIREBASE_PROJECT_ID:"test",
  DEEPSEEK_API_KEY:"fake", DAILY_CALLS:"100",
  BURST:{limit:async()=>({success:true})}, NETWORK:{limit:async()=>({success:true})},
  POLAR_TOKEN:"fake", POLAR_ENV:"sandbox", POLAR_MONTH_ID:"p1", POLAR_SEMESTER_ID:"p6",
};
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../schema.sql",import.meta.url),"utf8"));
env.DB = {prepare(sql) {
  const q=db.prepare(sql);
  return {bind(...args){return {
    first:async()=>q.get(...args),run:async()=>({meta:q.run(...args)})
  }}};
}};
const messages=[{role:"system",content:"Context"},{role:"user",content:"Explain ridge"}];
function request(uid,route="ask",body={messages},conf=env) {
  const req = new Request("https://worker.invalid/"+route,{method:"POST",headers:{
    Origin:env.SITE_ORIGIN, Authorization:uid?"Bearer "+uid:""
  },body:JSON.stringify(body)});
  return handle(req,conf,async token=>token);
}
let orders=[],calls=0,fail=false,recurring=false,lastSystem;
globalThis.fetch=async (url,init)=>{
  if (String(url).startsWith("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=")){
    const id=JSON.parse(init.body).idToken;
    const now=Date.now();
    if(id==="lookup-failed") return new Response(null,{status:403});
    return Response.json({users:[{createdAt:id==="returning"?now-86400000:now,
      lastLoginAt:id==="repeat"?now-60000:now}]});
  }
  if (String(url)==="https://api.deepseek.com/chat/completions"){
    calls++;
    assert.equal(JSON.parse(init.body).model,"deepseek-flash");
    lastSystem=JSON.parse(init.body).messages[0].content;
    assert.equal(init.headers.Authorization,"Bearer fake");
    await new Promise(r=>setTimeout(r,15));
    return Response.json({choices:[{message:{content:fail?"":"Answer"}}]});
  }
  if (String(url).startsWith("https://sandbox-api.polar.sh/v1/orders/?")) return Response.json({items:orders});
  assert.equal(url,"https://sandbox-api.polar.sh/v1/checkouts/");
  const info=JSON.parse(init.body);
  const id=info.products[0];
  assert.equal(info.embed_origin,env.SITE_ORIGIN);
  assert.equal(info.external_customer_id,info.metadata.tutor_account);
  return Response.json({url:"https://sandbox.polar.sh/checkout/test",currency:"eur",total_amount:id==="p1"?999:2999,
    tax_behavior:"inclusive",product_id:id,products:[{id,is_recurring:recurring}]});
};

test("verify signed Firebase JWT and reject wrong project or forged token",async()=>{
  const {privateKey,publicKey}=await generateKeyPair("RS256");
  const now=Math.floor(Date.now()/1000);
  const jwt=await new SignJWT({auth_time:now, firebase:{sign_in_provider:"google.com"},email_verified:true})
    .setSubject("student").setIssuer("https://securetoken.google.com/test").setAudience("test")
    .setIssuedAt(now).setExpirationTime(now+100).setProtectedHeader({alg:"RS256"}).sign(privateKey);
  const key=async()=>publicKey;
  assert.match(await verify(jwt,"test",key),/^ml_[0-9a-f]{64}$/);
  await assert.rejects(verify(jwt,"other",key));
  await assert.rejects(verify(jwt.slice(0,-5)+"xxxxx","test",key));
});
test("Berlin days and calendar month boundaries",()=>{
  assert.equal(studyDay(Date.parse("2026-07-01T22:00Z")),"2026-07-02");
  assert.equal(studyDay(Date.parse("2026-12-01T22:59Z")),"2026-12-01");
  assert.equal(studyDay(Date.parse("2026-12-01T23:00Z")),"2026-12-02");
  assert.equal(addMonths(Date.parse("2028-01-31"),1),Date.parse("2028-02-29"));
  assert.equal(addMonths(Date.parse("2026-08-31"),6),Date.parse("2027-02-28"));
});
test("signed out, incomplete config and bad input never reach model",async()=>{
  assert.equal((await request("")).status,401);
  assert.equal((await request("a","ask",{messages},{...env,DB:null})).status,503);
  assert.equal((await request("a","ask",{messages:[messages[0],{role:"user",content:[{text:"x"},{image_url:{url:"https://external.invalid"}}]}]})).status,400);
  assert.equal(calls,0);
});
test("one lifetime answer across devices, even after a new Berlin day",async()=>{
  const results=await Promise.all([request("a"),request("a")]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await request("a")).status,402);
  assert.equal(calls,1);
  assert.equal((await request("b")).status,200);
  db.exec("UPDATE tutor_accounts SET used_day='2000-01-01' WHERE account='a'");
  assert.equal((await request("a")).status,402);
  assert.equal((await (await request("a","access")).json()).trialUsed,1);
});
const statusOf = async id => (await request(id,"access",{})).json();
const visit = async code => (await (await request("","invite/visit",{code})).json()).receipt;
const accept = async (id,code) => {
  const receipt = await visit(code);
  return receipt ? (await request(id,"invite",{code,receipt})).json() : {accepted:false};
};
test("a fresh Firebase signup after opening a valid link must explicitly confirm within an hour",async()=>{
  const code=(await statusOf("inviter")).inviteCode;
  const receipt=await visit(code);
  assert.ok(receipt);
  assert.equal((await statusOf("inviter")).trialLimit,1);
  assert.equal((await request("first","invite",{code})).status,400);
  assert.equal((await accept("returning",code)).accepted,false);
  assert.equal((await accept("repeat",code)).accepted,false);
  assert.equal((await request("lookup-failed","invite",{code,receipt})).status,503);
  const other=(await statusOf("different-inviter")).inviteCode;
  assert.equal((await (await request("first","invite",{code:other,receipt})).json()).accepted,false);
  db.prepare("UPDATE tutor_invite_visits SET opened_at=1 WHERE receipt=?").run(receipt);
  assert.equal((await (await request("first","invite",{code,receipt})).json()).accepted,false);
  assert.equal((await statusOf("inviter")).trialLimit,1);
});

test("one verified friend extends the sender to five in total, then stops without a model call", async()=>{
  const user = "sender";
  const first = await (await request(user)).json();
  assert.equal(first.trialLimit,1);
  assert.equal(first.trialUsed,1);
  const code = first.inviteCode;
  assert.match(code,/^[0-9a-f]{32}$/);
  assert.equal((await accept(user,code)).accepted,false);
  assert.equal((await accept("a",code)).accepted,false);
  assert.equal((await request("","invite",{code})).status,401);
  assert.equal((await request("friend","invite",{code:"invalid"})).status,400);
  assert.equal((await request(user,"ask",{messages,trialLimit:999,shared:true})).status,402);
  const before = calls;
  const results=await Promise.all(["friend","friend","other"].map(id=>accept(id,code)));
  assert.equal(results.filter(r=>r.accepted).length,1);
  const friend = db.prepare("SELECT account FROM tutor_accounts WHERE invited_by=?").get(user).account;
  assert.equal((await accept(friend,code)).accepted,false);
  assert.equal((await accept(friend,(await statusOf("another")).inviteCode)).accepted,false);
  assert.equal((await statusOf("another")).trialLimit,1);
  assert.equal((await statusOf(friend)).trialUsed,0);
  assert.equal((await statusOf(friend)).trialLimit,1);
  const awarded = await statusOf(user);
  assert.equal(awarded.trialLimit,5);
  assert.equal(awarded.inviteCode,null);
  assert.equal(awarded.trialUsed,1);
  assert.equal(calls,before);
  for(let i=2;i<=4;i++) assert.equal((await (await request(user)).json()).trialUsed,i);
  const race = await Promise.all([request(user),request(user)]);
  assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
  db.exec("UPDATE tutor_accounts SET used_day='2000-01-01' WHERE account='sender'");
  assert.equal((await request(user)).status,402);
  assert.equal((await statusOf(user)).trialUsed,5);
  assert.equal(calls,before+4);
});
test("redeploying preserves both historic trial use and the upgraded balance",async()=>{
  db.exec("INSERT INTO tutor_usage(account,used_day,answers) VALUES ('legacy','2025-01-01',1)");
  const schema=readFileSync(new URL("../schema.sql",import.meta.url),"utf8");
  db.exec(schema);
  const code=(await statusOf("legacy")).inviteCode;
  assert.equal((await request("legacy")).status,402);
  assert.equal((await accept("first-visit",code)).accepted,true);
  assert.equal((await request("legacy")).status,200);
  db.exec(schema);
  const current=await statusOf("legacy");
  assert.equal(current.trialLimit,5);
  assert.equal(current.trialUsed,2);
});
test("free budget applies even when no checkout is configured",async()=>{
  const before=calls;
  for (const cutoff of ["0","1"]) {
    const response=await request("no-billing","ask",{messages},{...env,POLAR_TOKEN:"",FREE_CALL_CUTOFF:cutoff});
    assert.equal(response.status,429);
    assert.equal((await statusOf("no-billing")).trialUsed,0);
  }
  assert.equal(calls,before);
});
test("empty answer releases quota, photo counts once, checkout disabled without keys",async()=>{
  fail=true;
  assert.equal((await request("c")).status,502);
  fail=false;
  const photo={role:"user",content:[{text:"test"},{image_url:{url:"data:image/jpeg;base64,YQ=="}}]};
  assert.equal((await request("c","ask",{messages:[messages[0],photo]})).status,200);
  const res=await request("c","ask",{messages},{...env,POLAR_TOKEN:""});
  assert.equal(res.status,402);
  assert.equal((await res.json()).billing,false);
});
test("server checkout validates both one-time prices, rejects recurring",async()=>{
  for (const plan of ["month","semester"]) assert.equal((await request("a","checkout",{plan})).status,200);
  recurring=true;
  assert.equal((await request("a","checkout",{plan:"semester"})).status,503);
  recurring=false;
  assert.equal((await request("a","checkout",{plan:"unknown"})).status,400);
});
test("local demo prices cannot change the real or remote sandbox catalog", async()=>{
  const { activeUntil }=await import("../src/access.ts");
  const originalFetch=globalThis.fetch;
  const now=Date.now();
  const account="catalog";
  const localPrices={month:499,semester:1999};
  try {
    for (const [product_id,price,discount,months] of [["p1",999,499,1],["p6",2999,1999,6]]) {
      const order={customer:{external_id:account},metadata:{tutor_account:account},paid:true,status:"paid",
        currency:"eur",product_id,total_amount:price,refunded_amount:0,created_at:new Date(now).toISOString()};
      globalThis.fetch=async()=>Response.json({items:[order]});
      for(const config of [{...env,localPrices},{...env,localPrices,POLAR_ENV:"production"},
        {...env,localPrices,POLAR_ENV:"production",SITE_ORIGIN:"http://127.0.0.1:4788"}]) {
        order.total_amount=price;
        assert.equal(await activeUntil(config,account,now),addMonths(now,months));
        order.total_amount=discount;
        assert.equal(await activeUntil(config,account,now),0);
      }
    }
  } finally { globalThis.fetch=originalFetch; }
});
test("checkout alone never grants access. Paid orders activate without browser proof and refunds revoke",async()=>{
  const buyer="new-customer";
  await request(buyer);
  const res=await request(buyer,"checkout",{plan:"semester",embed_origin:"https://bad.invalid"});
  assert.equal(res.status,200);
  const status=async()=> (await (await request(buyer,"access",{paid:true,until:9999999999999})).json()).until;
  assert.equal(await status(),0);
  assert.equal((await request(buyer)).status,402);
  orders=[{customer:{external_id:buyer},metadata:{tutor_account:buyer},paid:true,status:"paid",
    currency:"eur",product_id:"p6",total_amount:2999,refunded_amount:0,created_at:new Date().toISOString()}];
  assert.equal(await status(),addMonths(Date.parse(orders[0].created_at),6));
  assert.equal((await request(buyer)).status,200);
  orders[0].status="refunded";
  assert.equal(await status(),0);
  assert.equal((await request(buyer)).status,402);
  orders=[];
});
test("orders scoped by user, product, amount, expiry and refund state",async()=>{
  const o={customer:{external_id:"a"},metadata:{tutor_account:"a"},paid:true,status:"paid",currency:"eur",
    product_id:"p1",total_amount:999,refunded_amount:0,created_at:new Date().toISOString()};
  for(const changes of [{product_id:"vendor"},{paid:false},{refunded_amount:999},{currency:"usd"},
    {metadata:{}},{total_amount:0},{created_at:"2020-01-01"}]){
    orders=[{...o,...changes}];
    assert.equal((await request("a")).status,402);
  }
  orders=[o];
  assert.equal((await request("b")).status,402);
  assert.equal((await request("a")).status,200);
  assert.ok((await (await request("a","checkout",{plan:"semester"})).json()).until);
  orders=[{...o,product_id:"p6",total_amount:2999}];
  assert.equal((await request("a")).status,200);
  orders=[];
  assert.equal((await request("a")).status,402);
});
test("paid daily quota counts only successful answers, including the free turn, with a protected reserve", async()=>{
  const account="quota";
  const conf={...env, PASS_DAILY_ANSWERS:"2", FREE_CALL_CUTOFF:"1"};
  assert.equal((await request(account,"ask",{messages},conf)).status,429);
  assert.equal((await request(account)).status,200);
  orders=[{customer:{external_id:account},metadata:{tutor_account:account},paid:true,status:"paid",
    currency:"eur",product_id:"p1",total_amount:999,refunded_amount:0,created_at:new Date().toISOString()}];
  fail=true;
  assert.equal((await request(account,"ask",{messages},conf)).status,502);
  fail=false;
  const paidAsk=()=>request(account,"ask",{messages},conf);
  assert.equal((await (await paidAsk()).json()).answers,2);
  assert.equal((await (await paidAsk()).json()).error,"pass_limit");
  db.exec("UPDATE tutor_accounts SET used_day='2000-01-01' WHERE account='quota'");
  assert.equal((await (await paidAsk()).json()).answers,1);
  assert.equal((await statusOf(account)).trialUsed,1);
  orders=[];
});
test("teaching mode and language use server-approved prompts only", async()=>{
  assert.equal((await request("custom","ask",{messages,mode:"privileged",bilingual:"anything"})).status,200);
  assert.match(lastSystem,/hint mode/);
  assert.doesNotMatch(lastSystem,/privileged|anything|Chinese/);
  assert.equal((await request("full","ask",{messages,mode:"full",bilingual:true})).status,200);
  assert.match(lastSystem,/Explain the full solution/);
  assert.match(lastSystem,/Chinese/);
});
test("global stop and burst limit prevent upstream usage", async()=>{
  const before=calls;
  assert.equal((await request("d","ask",{messages},{...env,DAILY_CALLS:"1"})).status,429);
  assert.equal((await request("d","ask",{messages},{...env,BURST:{limit:async()=>({success:false})}})).status,429);
  assert.equal(calls,before);
  assert.equal((await request("d")).status,200);
});
test("ALLOWED_TESTER_EMAILS restricts hosted Worker to whitelisted Google accounts during private testing", async()=>{
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const now = Math.floor(Date.now()/1000);
  const make = (sub, email) => new SignJWT({
    sub, auth_time: now - 10, email_verified: true, email, firebase: { sign_in_provider: "google.com" },
  }).setProtectedHeader({ alg: "RS256" }).setIssuer("https://securetoken.google.com/test")
    .setAudience("test").setIssuedAt(now - 5).setExpirationTime(now + 60).sign(privateKey);

  const ownerJwt = await make("u-owner", "Owner@TUM.de");
  const outsiderJwt = await make("u-stranger", "random@tum.de");
  const conf = { ...env, ALLOWED_TESTER_EMAILS: "owner@tum.de, test2@gmail.com" };

  const blocked = await handle(new Request("https://worker.invalid/access", {
    method: "POST", headers: { Origin: env.SITE_ORIGIN, Authorization: "Bearer " + outsiderJwt }, body: "{}",
  }), conf, (t, p, _k, allow) => verify(t, p, publicKey, allow));
  assert.equal(blocked.status, 403);
  assert.equal((await blocked.json()).error, "private_preview");

  const allowed = await handle(new Request("https://worker.invalid/access", {
    method: "POST", headers: { Origin: env.SITE_ORIGIN, Authorization: "Bearer " + ownerJwt }, body: "{}",
  }), conf, (t, p, _k, allow) => verify(t, p, publicKey, allow));
  assert.equal(allowed.status, 200);
});
