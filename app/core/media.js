/* AZATH0TH · Миний Ертөнц — Медиа (зураг, дуу, видео) ба шифрлэлт
   Медиа S дотор биш Supabase Storage-ийн хувийн «memories» bucket-д <user_id>/m/<moment_id>/… замаар хадгалагдана.
   Мөчид зөвхөн харьцангуй зам (m/<moment_id>/<файл>) үлдэнэ. Эхлээд IndexedDB-д хадгалаад, сүлжээтэй бөгөөд
   нэвтэрсэн үед илгээнэ (офлайн дараалал). Харуулахдаа IndexedDB-ээс эсвэл хугацаатай signed URL-аар авна. */
const MEDIA_BUCKET='memories';
let mdb=null;
function mdbOpen(){if(mdb)return mdb;mdb=new Promise((res,rej)=>{const r=indexedDB.open('azath0th-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'p'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return mdb}
async function mdbDo(mode,fn){const db=await mdbOpen();return new Promise((res,rej)=>{const tx=db.transaction('q',mode),st=tx.objectStore('q');const r=fn(st);tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)})}
const mdbGet=p=>mdbDo('readonly',st=>st.get(p)).catch(()=>null);
const mdbPut=o=>mdbDo('readwrite',st=>st.put(o));
const mdbDel=p=>mdbDo('readwrite',st=>st.delete(p)).catch(()=>{});
const mdbAll=()=>mdbDo('readonly',st=>st.getAll()).catch(()=>[]);
const mKey=p=>(sbUser?sbUser.id:'local')+'/'+p;
let mFlushing=false,mPending=0;
async function mediaPut(p,blob){await mdbPut({p,blob,type:blob.type,at:Date.now()});mediaFlush();}
let mAgain=false;
async function mediaFlush(){
 if(!sb||!sbUser||!navigator.onLine)return;if(mFlushing){mAgain=true;return}mFlushing=true;
 try{do{mAgain=false;const all=await mdbAll();mPending=all.length;
  for(const o of all){const {error}=await sb.storage.from(MEDIA_BUCKET).upload(mKey(o.p),o.blob,{contentType:o.type||'application/octet-stream',upsert:true});
   if(!error||/exists/i.test(error.message||'')){await mdbDel(o.p);mPending--}else{mAgain=false;break}}
 }while(mAgain)}catch(e){}
 mFlushing=false;
}
addEventListener('online',()=>mediaFlush());
async function mediaDel(p){if(!p)return;await mdbDel(p);mUrl.delete(p);try{if(sb&&sbUser)await sb.storage.from(MEDIA_BUCKET).remove([mKey(p)])}catch(e){}}
async function mediaBlob(p){const o=await mdbGet(p);if(o)return o.blob;if(!sb||!sbUser)return null;const {data}=await sb.storage.from(MEDIA_BUCKET).download(mKey(p));return data||null}
/* URL кэш: IndexedDB-д байгаа бол object URL, эс бөгөөс 1 цагийн signed URL */
const mUrl=new Map();
async function mediaURLs(paths){
 const out={},need=[];const now=Date.now();
 for(const p of paths){const c=mUrl.get(p);if(c&&c.exp>now){out[p]=c.u;continue}
  const o=await mdbGet(p);if(o){const u=URL.createObjectURL(o.blob);mUrl.set(p,{u,exp:Infinity});out[p]=u}else need.push(p)}
 if(need.length&&sb&&sbUser){try{const {data}=await sb.storage.from(MEDIA_BUCKET).createSignedUrls(need.map(mKey),3600);
  (data||[]).forEach((d,i)=>{if(d&&d.signedUrl){mUrl.set(need[i],{u:d.signedUrl,exp:now+3300e3});out[need[i]]=d.signedUrl}})}catch(e){}}
 return out;
}
/* <img|audio|video data-mp="m/…"> элементүүдийг автоматаар бөглөнө */
let hydT=null;
function hydrate(){clearTimeout(hydT);hydT=setTimeout(async()=>{
 const els=[...document.querySelectorAll('[data-mp]:not([data-mpd])')];if(!els.length)return;
 els.forEach(e=>e.dataset.mpd='1');
 const map=await mediaURLs([...new Set(els.map(e=>e.dataset.mp))]);
 els.forEach(e=>{const u=map[e.dataset.mp];if(u){if(e.tagName==='DIV')e.style.backgroundImage=`url("${u}")`;else e.src=u}else{e.classList.add('mp-miss');e.title='Сүлжээ/нэвтрэлт шаардлагатай'}});
},30)}
new MutationObserver(()=>{if(document.querySelector('[data-mp]:not([data-mpd])'))hydrate()}).observe(document.body,{childList:true,subtree:true});
/* Зураг шахах: урт тал max px, WebP (дэмжихгүй бол JPEG) */
async function compressImg(file,max,q){
 let src;try{src=await createImageBitmap(file)}catch(e){src=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file)})}
 const w0=src.width||src.naturalWidth,h0=src.height||src.naturalHeight,sc=Math.min(1,max/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*sc)),h=Math.max(1,Math.round(h0*sc));
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.drawImage(src,0,0,w,h);
 let b=await new Promise(r=>c.toBlob(r,'image/webp',q));if(!b||b.type!=='image/webp')b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));
 return {blob:b,w,h,ext:b.type==='image/webp'?'webp':'jpg'};
}
/* ---- WebCrypto: PBKDF2-SHA256 (250 000 давталт) + AES-GCM 256. Нууц үгийг хаана ч хадгалахгүй. ---- */
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function deriveKey(pw,salt){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function sealWith(key,salt,obj){const iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(obj))));
 return {v:1,alg:'AES-GCM-256',kdf:'PBKDF2-SHA256',it:250000,salt:b64e(salt),iv:b64e(iv),ct:b64e(ct)}}
async function openWith(key,lock){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(lock.iv)},key,b64d(lock.ct));return JSON.parse(new TextDecoder().decode(pt))}
