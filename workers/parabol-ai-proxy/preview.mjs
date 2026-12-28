// Local development harness only. Wrangler deploys src/index.ts, never this server.
import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,statSync} from "node:fs";
import {resolve,extname,sep} from "node:path";
import {randomUUID} from "node:crypto";
import {spawn} from "node:child_process";
import {fileURLToPath} from "node:url";
import {handle} from "./src/index.ts";
import {previewPrices} from "../../src/lib/tutor-prices.ts";

const root=fileURLToPath(new URL("../../.tutor-preview/",import.meta.url));
const home=readFileSync(resolve(root,"index.html"),"utf8");
const db=new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("./schema.sql",import.meta.url),"utf8"));
const nonce=randomUUID();
const friendNonce=randomUUID();
const live=process.argv.includes("--deepseek");
if(live && !process.env.DEEPSEEK_API_KEY)throw Error("Missing DEEPSEEK_API_KEY");
const port=4788;
const origin="http://127.0.0.1:"+port;
const env={
  SITE_ORIGIN:origin, FIREBASE_PROJECT_ID:"local",
  DEEPSEEK_API_KEY:live?process.env.DEEPSEEK_API_KEY:"mock", DAILY_CALLS:"3",
  BURST:{limit:async()=>({success:true})},NETWORK:{limit:async()=>({success:true})},
  DB:{prepare(sql){const q=db.prepare(sql);return {bind(...args){return {
    first:async()=>q.get(...args),run:async()=>({meta:q.run(...args)})
  }}}}}
};
delete process.env.DEEPSEEK_API_KEY;
const orders = new Map();
if (!live) {
  Object.assign(env, {localPrices:previewPrices, POLAR_ENV:"sandbox", POLAR_MONTH_ID:"demo-month",
    POLAR_SEMESTER_ID:"demo-semester", POLAR_TOKEN:"demo", DAILY_CALLS:"100"});
  globalThis.fetch = async (url, init) => {
    if (url.startsWith("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=")) {
      const now = Date.now();
      return Response.json({users:[{createdAt:now, lastLoginAt:now}]});
    }
    if (url.startsWith("https://sandbox-api.polar.sh/v1/orders/"))
      return Response.json({items: [...orders.values()]});
    if (url === "https://sandbox-api.polar.sh/v1/checkouts/") {
      const body = JSON.parse(init.body);
      const product_id = body.products[0];
      const total_amount = product_id === env.POLAR_MONTH_ID ? previewPrices.month : previewPrices.semester;
      orders.set(body.external_customer_id, {customer:{external_id:body.external_customer_id}, metadata:body.metadata,
        product_id, total_amount, refunded_amount:0, currency:"eur", paid:true, status:"paid",
        created_at:new Date().toISOString()});
      return Response.json({url:"https://sandbox.polar.sh/checkout/demo", product_id, total_amount,
        currency:"eur",tax_behavior:"inclusive",products:[{id:product_id,is_recurring:false}]});
    }
    if (url !== "https://api.deepseek.com/chat/completions") throw Error("Offline preview");
    const content = "Local demo · This is a sample answer. Send a second question to try the checkout without paying.";
    return Response.json({choices:[{message:{content}}]});
  };
}
const inject=`<script>
const openedInvite=location.hash.startsWith("#invite=");
const invited=${!live} && openedInvite;
window.firebase={apps:[{}],auth:()=>({currentUser:{uid:invited?"friend":"preview",getIdToken:async()=>invited?"${friendNonce}":"${nonce}"}})};
const nativeFetch=window.fetch.bind(window);
window.fetch=(url,init)=>nativeFetch(typeof url==="string" && url.startsWith("https://worker.invalid/") ? url.replace("https://worker.invalid","/local") : url,init);
window.addEventListener("load",()=>{
  const wait=setInterval(()=>{const btn=document.querySelector("astro-island:not([ssr]) .ai-fab");if(btn){clearInterval(wait);if(location.pathname==="/in2064/"&&!openedInvite)btn.click()}},150);
});
</script><style>.ai-drawer.open:before{content:"${live?'Local DeepSeek · Your API balance will be used':'Local demo · No API cost or payment'}";text-align:center;font:13px system-ui;color:white;background:#184875;padding:6px}</style>`;
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2",".png":"image/png"};
const server=createServer(async(req,res)=>{
  try{
    if(req.headers.host!=="127.0.0.1:"+port){res.writeHead(403).end();return}
    const path=new URL(req.url,origin).pathname;
    res.setHeader("Cache-Control","no-store");
    if(path.startsWith("/local/")){
      const friend=!live && req.headers.authorization==="Bearer "+friendNonce;
      if (live && path.startsWith("/local/invite")) {res.writeHead(403).end();return}
      if(req.method!=="POST" || req.headers.origin!==origin || (path!=="/local/invite/visit" && !friend && req.headers.authorization!=="Bearer "+nonce)){res.writeHead(403).end();return}
      const body=[];let size=0;
      for await (const part of req){size+=part.length;if(size>2500000){res.writeHead(413).end();return}body.push(part)}
      const account = friend ? "local-friend" : "local";
      const response=await handle(new Request(origin+path.slice(6),{method:"POST",headers:{origin,authorization:req.headers.authorization??""},body:Buffer.concat(body)}),env,async()=>account);
      const data = await response.json();
      if (live) data.inviteCode = null;
      if (!live && data.answer && orders.has(account)) data.answer = "Local demo · Pass active. Your follow-up reached the tutor.";
      if (!live && data.billing) data.demo = true;
      res.writeHead(response.status,{"Content-Type":"application/json"}).end(
        JSON.stringify(!live && data.url ? {processing:true, demoCents:orders.get(account)?.total_amount} : data));
      return;
    }
    if(req.method!=="GET" || !path.startsWith("/in2064/")){res.writeHead(404).end();return}
    const file=resolve(root,decodeURIComponent(path.slice(8)));
    if(file!==resolve(root)&&!file.startsWith(resolve(root)+sep)){res.writeHead(403).end();return}
    const target=statSync(file).isDirectory()?resolve(file,"index.html"):file;
    const ext=extname(target);
    if(!mime[ext]){res.writeHead(404).end();return}
    res.setHeader("Content-Type",mime[ext]);
    res.setHeader("Content-Security-Policy","default-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'");
    if(ext===".html")res.end((target===resolve(root,"index.html")?home:readFileSync(target,"utf8")).replace("<head>","<head>"+inject));
    else res.end(readFileSync(target));
  }catch{res.writeHead(404).end()}
});
server.listen(port,"127.0.0.1",()=>{
  console.log(origin+"/in2064/   Close this window to stop the local preview.");
  if(process.argv.includes("--open"))spawn("explorer.exe",[origin+"/in2064/"],{windowsHide:true});
});