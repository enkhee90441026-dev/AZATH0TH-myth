/* AZATH0TH · Миний Ертөнц — AI: claude.ai дотор эсвэл өөрийн API түлхүүрээр (Муза)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ===== AI (Муза) ===== */
let TTS=null,ttsOff=false,SMP=null,IMG_LIM=null;
async function initAI(){
 if(!(window.claude&&claude.use)){enableLocalAI();if(SMP&&!typing()&&!modalOpen())route();return}
 try{SMP=await claude.use('sample');if(SMP){const l=await SMP.limits().catch(()=>null);IMG_LIM=l&&l.images||null}}catch(e){}
 if(cur()==='projects'&&!typing()&&!modalOpen())route();
}
function aiErr(c){return {not_granted:'Claude ашиглах зөвшөөрөл өгөөгүй байна',sampling_disabled:'Энэ бүртгэл дээр Claude ашиглах боломжгүй',rate_limited:'Хэт олон хүсэлт илгээлээ. Түр хүлээгээд дахин оролдоно уу',image_rejected:'Зургийг уншиж чадсангүй. Өөр, илүү тод зураг сонгоно уу',images_unavailable:'Энэ орчинд зураг илгээх боломжгүй',invalid_json:'Зургаас үг олдсонгүй. Илүү тод зураг оруулаад дахин оролдоно уу',empty_completion:'Зургаас үг олдсонгүй',refused:'Энэ зургийг боловсруулах боломжгүй',session_expired:'Дахин нэвтэрнэ үү',no_key:'Тохиргоо → «Синк ба AI» хэсэгт Anthropic API түлхүүрээ оруулна уу',bad_key:'Anthropic API түлхүүр буруу эсвэл эрхгүй байна',overloaded:'Claude түр ачаалалтай байна. Хэсэг хүлээгээд дахин оролдоно уу',network:'Сүлжээний алдаа. Интернэтээ шалгаад дахин оролдоно уу',bad_request:'Хүсэлт амжилтгүй боллоо. Дахин оролдоно уу',cancelled:''}[c]??'Алдаа гарлаа. Дахин оролдоно уу'}



/* ===== claude.ai-гаас гадуурх орчин (GitHub Pages, Vercel, өөрийн домэйн) =====
   AI: хэрэглэгчийн өөрийн Anthropic API түлхүүрээр шууд Claude-г дуудна.
   Синк: хэрэглэгчийн GitHub token-оор хувийн (secret) Gist-д хадгална.
   Түлхүүрүүд зөвхөн энэ хөтөчийн localStorage-д байх ба S (нөөц, Gist)-д ордоггүй. */
const HOSTED=!!(window.claude&&claude.use);
const LS={get(k){try{return localStorage.getItem(k)||''}catch(e){return ''}},set(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
const AKEY='az-anthropic-key',GTOK='az-gh-token',GID='az-gist-id',GMOD='az-mod',GSEEN='az-gist-seen',GFILE='azath0th-workspace.json';
const AI_MODEL='claude-opus-5-5';
let SDK=null;
async function sdk(){if(!SDK){const m=await import(new URL('../vendor/anthropic-sdk.js',document.baseURI).href);SDK=m.default||m.Anthropic}return SDK}
function blob64(b){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)})}
function apiErr(e,C){
 if(e&&e.code&&!(e instanceof Error))return e;
 if((C&&e instanceof C.APIUserAbortError)||(e&&e.name==='AbortError'))return {code:'cancelled'};
 const s=e&&e.status;
 if(s===401||s===403)return {code:'bad_key'};
 if(s===429)return {code:'rate_limited'};
 if(s>=500)return {code:'overloaded'};
 if(s===400||s===413)return {code:'bad_request'};
 return {code:s?'error':'network'};
}
async function askClaude(content,{signal,onText,effort='medium'}={}){
 const key=LS.get(AKEY);if(!key)throw {code:'no_key'};
 let C=null,text='';
 try{
  C=await sdk();
  const client=new C({apiKey:key,dangerouslyAllowBrowser:true,maxRetries:2});
  const st=client.beta.messages.stream({model:AI_MODEL,max_tokens:16000,output_config:{effort},
   betas:['server-side-fallback-2026-07-01'],fallbacks:'default',
   messages:[{role:'user',content}]},{signal});
  st.on('text',(d,snap)=>{text=snap;onText&&onText({text})});
  const msg=await st.finalMessage();
  if(msg.stop_reason==='refusal')throw {code:'refused',text};
  text=msg.content.filter(b=>b.type==='text').map(b=>b.text).join('');
  return {text};
 }catch(e){const r=apiErr(e,C);if(text&&!r.text)r.text=text;throw r}
}
function parseJSON(t){
 t=String(t||'').replace(/```(?:json)?/gi,'').trim();
 try{return JSON.parse(t)}catch(e){}
 for(const [o,c] of [['[',']'],['{','}']]){const a=t.indexOf(o),b=t.lastIndexOf(c);if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch(e){}}}
 throw {code:'invalid_json'};
}
function makeSampler(){
 const f=(prompt,o={})=>askClaude(prompt,{signal:o.signal,onText:o.onText});
 f.json=async(prompt,o={})=>{
  const ims=o.images||[],content=[];
  for(const im of ims)content.push({type:'image',source:{type:'base64',media_type:/^image\/(jpeg|png|gif|webp)$/.test(im.type)?im.type:'image/jpeg',data:await blob64(im)}});
  content.push({type:'text',text:prompt});
  try{const r=await askClaude(content,{signal:o.signal,effort:o.modelTier==='quick'?'low':'medium'});return parseJSON(r.text)}
  catch(e){if(e&&e.code==='bad_request'&&ims.length)throw {code:'image_rejected'};throw e}
 };
 f.limits=async()=>({images:{maxCount:5}});
 return f;
}
function enableLocalAI(){if(HOSTED)return;if(LS.get(AKEY)){SMP=makeSampler();IMG_LIM={maxCount:5}}else{SMP=null;IMG_LIM=null}}
