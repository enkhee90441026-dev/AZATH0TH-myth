/* Edge Function-ууд: Supabase, Anthropic, web-push-ийг хуурамчаар сольж шалгана.
   Ажиллуулах: node --test "tests/*.test.mjs"  (Node 22.18+, нэмэлт суулгац хэрэггүй) */
import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';
const W=globalThis.__w={user:null,tables:{},calls:[],ai:null,pushed:[],updates:[]};
const MOD={
 'npm:@anthropic-ai/sdk':`export default class{constructor(o){this.o=o;this.beta={messages:{create:async b=>{globalThis.__w.calls.push(b);return globalThis.__w.ai}}}}}`,
 'npm:@supabase/supabase-js':`const W=globalThis.__w;
  export function createClient(){return {auth:{getUser:async()=>({data:{user:W.user}})},from:t=>{const f=[];let up=null;
   const rows=()=>(W.tables[t]||[]).filter(r=>f.every(([k,v])=>r[k]===v));
   const q={select:()=>q,eq:(k,v)=>{f.push([k,v]);return q},update:v=>{up=v;return q},delete:()=>q,upsert:async()=>({}),maybeSingle:async()=>({data:rows()[0]||null}),
    then:(ok)=>{if(up)W.updates.push({t,f,up});ok({data:rows()})}};return q}}}`,
 'npm:web-push':`export default {generateVAPIDKeys:()=>({publicKey:'p',privateKey:'k'}),setVapidDetails(){},sendNotification:async(s,m)=>{globalThis.__w.pushed.push([s.endpoint,JSON.parse(m)])}}`
};
registerHooks({resolve(s,c,n){const k=Object.keys(MOD).find(k=>s.startsWith(k));return k?{url:'data:text/javascript,'+encodeURIComponent(MOD[k]),shortCircuit:true}:n(s,c)}});
let H;globalThis.Deno={env:{get:k=>k==='NOKEY'?undefined:'x-'+k},serve:h=>{H=h}};
const load=async f=>{await import('../supabase/functions/'+f+'/index.ts');return H};
const ai=await load('ai-ask'),push=await load('push');
const post=(h,b,hd={})=>h(new Request('http://x',{method:'POST',body:JSON.stringify(b),headers:{Authorization:'Bearer t',...hd}})).then(async r=>({s:r.status,j:await r.json()}));
const say=(text,stop_reason='end_turn')=>({stop_reason,content:text?[{type:'text',text}]:[]});
const reset=()=>{W.calls.length=W.pushed.length=W.updates.length=0;W.user={id:'me'};W.ai=say('ok');W.tables={app_secrets:[{k:'owner_id',v:'me'},{k:'cron_secret',v:'c'},{k:'vapid_public',v:'p'},{k:'vapid_private',v:'k'}],ws:[{user_id:'me',data:'{"money":{"tx":[{"d":"2026-12-01","type":"out","amt":5000,"cat":"food"}]}}'}]}};

test('ai-ask: эзэмшигч асуухад өөрийн өгөгдлөөс хариулна',async()=>{reset();const r=await post(ai,{q:'Хэд зарцуулсан бэ?'});assert.deepEqual(r,{s:200,j:{text:'ok'}});assert.match(W.calls[0].messages[0].content[0].text,/2026-12-01\|out\|5000\|food/)});
test('ai-ask: өөр хэрэглэгч Claude-ийг дуудаж чадахгүй',async()=>{reset();W.user={id:'stranger'};const r=await post(ai,{mode:'muse',prompt:'hi'});assert.equal(r.s,403);assert.equal(r.j.error,'not_owner');assert.equal(W.calls.length,0)});
test('ai-ask: эзэмшигч тодорхойгүй бол хаалттай',async()=>{reset();W.tables.app_secrets=[];const r=await post(ai,{q:'x'});assert.equal(r.j.error,'no_owner');assert.equal(W.calls.length,0)});
test('ai-ask: нэвтрээгүй бол 401',async()=>{reset();W.user=null;assert.equal((await post(ai,{q:'x'})).s,401)});
test('ai-ask: тасарсан хариултыг бүтэн мэт харуулахгүй',async()=>{reset();W.ai=say('Эхлэл','max_tokens');let r=await post(ai,{q:'x'});assert.equal(r.j.truncated,true);assert.match(r.j.text,/^Эхлэл[\s\S]*тасарлаа/);W.ai=say('','max_tokens');r=await post(ai,{q:'x'});assert.equal(r.j.error,'too_long')});
test('push: нэг хэрэглэгчийн буруу цагийн бүс бусдын сануулгыг зогсоохгүй',async()=>{reset();
 const now=new Date(),z=n=>String(n).padStart(2,'0'),mt=z(now.getUTCHours())+':'+z(now.getUTCMinutes());
 const prefs={moment:true,mt,daily:false,workout:false};
 W.tables.reminders=[{user_id:'bad',tz:'Not/AZone',prefs,last_sent:{}},{user_id:'me',tz:'UTC',prefs,last_sent:{}}];W.tables.push_subs=[{user_id:'me',endpoint:'e1',p256dh:'a',auth:'b'}];
 const err=console.error;console.error=()=>{};const r=await post(push,{action:'cron'},{'x-cron-secret':'c'});console.error=err;
 assert.deepEqual(r,{s:200,j:{ok:true,sent:1,failed:1}});assert.equal(W.pushed[0][0],'e1');assert.equal(W.updates.length,1)});
test('push: cron нууц үггүй бол 401',async()=>{reset();assert.equal((await post(push,{action:'cron'},{'x-cron-secret':'no'})).s,401)});
