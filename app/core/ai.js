/* AZATH0TH · Миний Ертөнц — AI: claude.ai дотор эсвэл Supabase Edge Function «ai-ask»-аар (Муза, AI туслах)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ===== AI (Муза) ===== */
let TTS=null,ttsOff=false,SMP=null,IMG_LIM=null;
async function initAI(){
 if(!(window.claude&&claude.use)){enableLocalAI();if(SMP&&!typing()&&!modalOpen())route();return}
 try{SMP=await claude.use('sample');if(SMP){const l=await SMP.limits().catch(()=>null);IMG_LIM=l&&l.images||null}}catch(e){}
 if(cur()==='projects'&&!typing()&&!modalOpen())route();
}
function aiErr(c){return {not_granted:'Claude ашиглах зөвшөөрөл өгөөгүй байна',sampling_disabled:'Энэ бүртгэл дээр Claude ашиглах боломжгүй',rate_limited:'Хэт олон хүсэлт илгээлээ. Түр хүлээгээд дахин оролдоно уу',image_rejected:'Зургийг уншиж чадсангүй. Өөр, илүү тод зураг сонгоно уу',images_unavailable:'Энэ орчинд зураг илгээх боломжгүй',invalid_json:'Зургаас үг олдсонгүй. Илүү тод зураг оруулаад дахин оролдоно уу',empty_completion:'Зургаас үг олдсонгүй',refused:'Энэ хүсэлтийг боловсруулах боломжгүй',not_owner:'AI туслах зөвхөн эзэмшигчийн бүртгэлд ажиллана',no_owner:'AI туслахын тохиргоо дутуу байна: өгөгдлийн сангийн 006 шинэчлэлийг ажиллуулна уу',too_long:'Хариулт хэт урт болж тасарлаа. Асуултаа жижиг хэсэгт хувааж дахин асууна уу',unauthorized:'Дахин нэвтэрнэ үү',session_expired:'Дахин нэвтэрнэ үү',bad_key:'Anthropic API түлхүүр буруу эсвэл эрхгүй байна',overloaded:'Claude түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоно уу',network:'Сүлжээний алдаа. Интернэтээ шалгаад дахин оролдоно уу',bad_request:'Хүсэлт амжилтгүй боллоо. Дахин оролдоно уу',no_key:'AI туслах тохируулагдаагүй байна: Supabase-д ANTHROPIC_API_KEY secret нэмнэ үү',no_login:'AI ашиглахын тулд нэвтэрсэн байх шаардлагатай',server:'Серверийн алдаа гарлаа. Дахин оролдоно уу',cancelled:''}[c]??'Алдаа гарлаа. Дахин оролдоно уу'}



/* ===== claude.ai-гаас гадуурх орчин (GitHub Pages, Vercel, өөрийн домэйн) =====
   AI: Supabase Edge Function «ai-ask» (түлхүүр серверт).
   Синк: хэрэглэгчийн GitHub token-оор хувийн (secret) Gist-д хадгална.
   Түлхүүрүүд зөвхөн энэ хөтөчийн localStorage-д байх ба S (нөөц, Gist)-д ордоггүй. */
const HOSTED=!!(window.claude&&claude.use);
const LS={get(k){try{return localStorage.getItem(k)||''}catch(e){return ''}},set(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
const AKEY='az-anthropic-key',GTOK='az-gh-token',GID='az-gist-id',GMOD='az-mod',GSEEN='az-gist-seen',GFILE='azath0th-workspace.json';
const AI_MODEL='claude-opus-5-5';
/* Claude API түлхүүр frontend-д хэзээ ч байхгүй: бүх AI хүсэлт Supabase Edge Function «ai-ask»-аар дамжина.
   Өмнөх хувилбарт энэ хөтөчид хадгалсан түлхүүр байвал устгана. */
LS.set(AKEY,'');
async function aiCall(body){
 if(!sb||!sbUser)throw {code:'no_login'};
 let r;try{r=await sb.functions.invoke('ai-ask',{body})}catch(e){throw {code:'network'}}
 if(r.error){let code='error';try{const j=await r.error.context.json();code=j.error||code}catch(_){if(/fetch|network|Failed to send/i.test(r.error.message||''))code='network'}throw {code}}
 if(r.data&&r.data.error)throw {code:r.data.error};
 return r.data||{};
}
function parseJSON(t){
 t=String(t||'').replace(/```(?:json)?/gi,'').trim();
 try{return JSON.parse(t)}catch(e){}
 for(const [o,c] of [['[',']'],['{','}']]){const a=t.indexOf(o),b=t.lastIndexOf(c);if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch(e){}}}
 throw {code:'invalid_json'};
}
function makeSampler(){
 const f=async(prompt,o={})=>{const d=await aiCall({mode:'muse',prompt});o.onText&&o.onText({text:d.text||''});return {text:d.text||''}};
 f.json=async(prompt)=>parseJSON((await aiCall({mode:'muse',prompt})).text);
 f.limits=async()=>({images:null});
 return f;
}
function enableLocalAI(){if(HOSTED)return;SMP=(sb&&sbUser)?makeSampler():null;IMG_LIM=null}
