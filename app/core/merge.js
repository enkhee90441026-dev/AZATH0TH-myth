/* AZATH0TH · Миний Ертөнц — Хоёр төхөөрөмжийн өөрчлөлтийг нэгтгэх (3 талт merge)
   Энгийн (classic) script. Гадны хамааралгүй цэвэр функцууд тул tests/merge.test.mjs-ээр шалгагдана.

   base   — хоёр тал хамгийн сүүлд адилхан байсан төлөв (мэдэгдэхгүй бол undefined)
   mine   — энэ төхөөрөмж дээрх төлөв
   theirs — үүлэн дэх төлөв (нөгөө төхөөрөмжөөс ирсэн)

   Дүрэм:
   1) Нэг тал л өөрчилсөн бол тэр талынхыг авна (устгасан ч мөн адил).
   2) Хоёр тал өөр өөр зүйл өөрчилсөн бол хоёуланг нь авна.
   3) Нэг бичвэрийг хоёр тал зэрэг зассан бол энэ төхөөрөмжийнх үлдэж, нөгөөх нь тусдаа хуулбар болно. Юу ч алга болохгүй. */
const azMerge=(()=>{
 const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const canon=x=>{if(Array.isArray(x))return '['+x.map(canon).join(',')+']';
  if(isObj(x))return '{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';
  return x===undefined?'~':JSON.stringify(x)};
 const same=(a,b)=>a===b||canon(a)===canon(b);
 /* Жагсаалтын мөрийг таних түлхүүр. Давхардвал дугаар залгана. */
 const KEYS=['id','p','key','k','t','name','d'];
 const keyOf=x=>{if(isObj(x)){for(const k of KEYS)if(x[k]!=null&&x[k]!=='')return k+':'+canon(x[k])}return 'v:'+canon(x)};
 const index=L=>{const seen={},m=new Map();(L||[]).forEach(x=>{const k=keyOf(x),n=seen[k]=(seen[k]||0)+1;m.set(n>1?k+'#'+n:k,x)});return m};
 const TEXT=['body','text','desc','msg'];
 const ADD=['wwlog','pomos'];                 /* өдөр тутмын тоолуур: хоёр талын нэмэгдлийг нийлүүлнэ */
 const COPY=['journal','notes','docs','projects','capsules','dream','life','people'];
 const NOTE=' (нөгөө төхөөрөмжийн хувилбар)';

 function val(b,m,t,key,ctx){
  if(same(m,t))return m;
  if(ctx.known){if(same(m,b))return t;if(same(t,b))return m}
  if(m===undefined)return t;                  /* энд устгасан, тэнд зассан → засварыг үлдээнэ */
  if(t===undefined)return m;
  if(Array.isArray(m)&&Array.isArray(t))return list(Array.isArray(b)?b:undefined,m,t,key,ctx);
  if(isObj(m)&&isObj(t))return obj(isObj(b)?b:undefined,m,t,key,ctx);
  if(ctx.add&&typeof m==='number'&&typeof t==='number'){const z=typeof b==='number'?b:0;return ctx.known?m+t-z:Math.max(m,t)}
  if(key==='u'&&typeof m==='number'&&typeof t==='number')return Math.max(m,t);
  if(typeof m==='string'&&typeof t==='string'&&TEXT.includes(key)){if(t.includes(m))return t;if(m.includes(t))return m;ctx.clash=true}
  return m;
 }
 function obj(b,m,t,key,ctx){
  /* Шифрлэгдсэн мөчийн salt, iv, агуулга салж болохгүй: бүхэлд нь авна */
  if(m.locked||t.locked||(b&&b.locked)){ctx.clash=true;return m}
  const r={},c={...ctx,known:ctx.known&&b!==undefined,add:ctx.add||ADD.includes(key)};
  for(const k of new Set([...Object.keys(m),...Object.keys(t)])){const v=val(b?b[k]:undefined,m[k],t[k],k,c);if(v!==undefined)r[k]=v}
  if(c.clash)ctx.clash=true;
  return r;
 }
 function list(b,m,t,key,ctx){
  const B=index(b),M=index(m),T=index(t),known=ctx.known&&b!==undefined,out=new Map(),copies=[];
  for(const k of new Set([...M.keys(),...T.keys()])){
   const c={known,add:false,clash:false};let v=val(B.get(k),M.get(k),T.get(k),'',c);
   if(v===undefined)continue;
   if(c.clash){const o=T.get(k);if(ctx.top&&COPY.includes(key)&&isObj(o)&&o.id!=null){const cp={...o,id:o.id+'-'+ctx.uid(),t:(o.t||'')+NOTE};
     delete cp.pub;delete cp.pubCover;delete cp.pubCoverOf;copies.push([k,cp])}else ctx.clash=true}
   out.set(k,v);
  }
  /* Дараалал: энд зөөгөөгүй бол үүлнийх, зөөсөн бол эндхийг баримтална */
  const ord=(X,Y)=>[...X.keys()].filter(k=>Y.has(k)).join('\n');
  const moved=known?ord(M,B)!==ord(B,M):true;
  const P=[...(moved?M:T).keys()].filter(k=>out.has(k)),O=[...(moved?T:M).keys()];
  O.forEach((k,i)=>{if(!out.has(k)||P.includes(k))return;let at=0;for(let j=i-1;j>=0;j--){const q=P.indexOf(O[j]);if(q>=0){at=q+1;break}}P.splice(at,0,k)});
  const res=[];P.forEach(k=>{res.push(out.get(k));copies.forEach(([kk,cp])=>{if(kk===k)res.push(cp)})});
  if(ctx.stat)ctx.stat.copies+=copies.length;
  return res;
 }
 /* Бүхэл төлөвийг нэгтгэнэ. stat.copies — үүсгэсэн хуулбарын тоо */
 function merge3(base,mine,theirs,uid,stat){
  const known=isObj(base),r={};
  for(const k of new Set([...Object.keys(mine),...Object.keys(theirs)])){
   const v=val(known?base[k]:undefined,mine[k],theirs[k],k,{known,add:false,top:true,uid,stat});if(v!==undefined)r[k]=v}
  return r;
 }
 /* Шинэ төлөвийг хуучин объектууд дээр нь буулгана: нээлттэй байгаа форм, засварлагч хуучин объектоо алдахгүй */
 function adopt(cur,next){
  if(Array.isArray(cur)&&Array.isArray(next)){const C=index(cur),N=index(next);const L=[...N].map(([k,n])=>C.has(k)?adopt(C.get(k),n):n);cur.length=0;cur.push(...L);return cur}
  if(isObj(cur)&&isObj(next)){
   if(cur.__open)return JSON.stringify(cur)===JSON.stringify(next)?cur:next;   /* нээлттэй түгжээтэй мөч */
   for(const k of Object.keys(cur))if(!(k in next))delete cur[k];
   for(const k of Object.keys(next))cur[k]=adopt(cur[k],next[k]);
   return cur}
  return next;
 }
 return {merge3,adopt,same};
})();
if(typeof module!=='undefined')module.exports=azMerge;
