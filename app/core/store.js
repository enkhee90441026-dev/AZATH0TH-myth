/* AZATH0TH · Миний Ертөнц — Өгөгдөл (S): анхны төлөв, migration, хадгалалт, claude.ai үүлэн синк
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= MIGRATION =================
   S.schemaVersion — өгөгдлийн бүтцийн хувилбар. Бүтэц өөрчлөх бүрт:
   1) SCHEMA-г 1-ээр нэмнэ, 2) MIGRATIONS-д хуучин → шинэ хэлбэрт шилжүүлэх функц нэмнэ.
   Migration ажиллахаас өмнө хуучин өгөгдлийг localStorage-д az_bak_<огноо> нэрээр нөөцөлнө (сүүлийн 3-ыг үлдээнэ). */
const SCHEMA=3;
const MIGRATIONS=[
 /* 0 → 1: schemaVersion талбар нэмэгдсэн. Бусад өгөгдөл өөрчлөгдөхгүй. */
 o=>o,
 /* 1 → 2: Тэмдэглэл бүр «мөч» болно — зураг, цуглуулгын хоосон жагсаалт нэмнэ. Бичвэр, огноо, сэтгэл санаа хэвээр. */
 o=>{(o.journal||[]).forEach(j=>{if(j&&!j.locked){if(!Array.isArray(j.photos))j.photos=[];if(!Array.isArray(j.cols))j.cols=[]}});return o},
 /* 2 → 3: Амьдралын timeline (S.life)-ийг «Миний зам» (S.path)-аас үүсгэнэ; Капсул, Хүмүүс хоосон жагсаалт. S.path хэвээр үлдэнэ. */
 o=>{if(!Array.isArray(o.life))o.life=(Array.isArray(o.path)?o.path:[]).map(p=>({id:p.id||uid(),t:p.t||'',desc:p.s||'',when:p.w||'',date:'',place:'',status:p.st==='done'?'past':p.st==='now'?'now':'goal',pub:false}));
  if(!Array.isArray(o.capsules))o.capsules=[];if(!Array.isArray(o.people))o.people=[];return o},
];
function backupRaw(raw){
 try{
  const k='az_bak_'+dkey();if(!localStorage.getItem(k))localStorage.setItem(k,raw);
  const ks=Object.keys(localStorage).filter(x=>/^az_bak_\d{4}-\d\d-\d\d$/.test(x)).sort();
  ks.slice(0,Math.max(0,ks.length-3)).forEach(x=>localStorage.removeItem(x));
 }catch(e){}
}
function migrate(o){
 o=o||{};let v=+o.schemaVersion||0;
 if(v>=SCHEMA)return o;
 if(Object.keys(o).length)backupRaw(JSON.stringify(o));
 while(v<SCHEMA){o=MIGRATIONS[v](o)||o;v++}
 o.schemaVersion=SCHEMA;return o;
}
function starter(){
 const t=TODAY();
 return {v:4,schemaVersion:SCHEMA,name:'AZATH0TH',theme:'blood',scan:false,glitch:true,drips:true,fx:true,intro:true,focus:'',quoteIx:0,myQuotes:[],
  tasks:[
   {id:uid(),t:'Солонгос хэл: өнөөдрийн шинэ үгсийг цээжлэх',col:'doing',tag:'хэл',due:t},
   {id:uid(),t:'“Мартагдсан ертөнц” — эхний бүлгийн төлөвлөгөө гаргах',col:'todo',tag:'бүтээл',due:''},
   {id:uid(),t:'Жижиг өрөөнд тохирох хувцасны шүүгээ судлах',col:'todo',tag:'гэр',due:''},
   {id:uid(),t:'Энэ орон зайг өөртөө тохируулах',col:'done',tag:'систем',due:''}],
  goals:[
   {id:uid(),t:'Солонгос хэл — TOPIK 4',area:'Хэл',steps:[{t:'Хэлний бэлтгэлийн анхан шатыг амжилттай дүүргэх',d:false},{t:'TOPIK I шалгалт өгөх',d:false},{t:'TOPIK II-оор 4-р түвшин авах',d:false}]},
   {id:uid(),t:'Медиа, харилцаа холбооны бакалавр',area:'Боловсрол',steps:[{t:'Сонирхож буй их сургуулиудын жагсаалт гаргах',d:false},{t:'Тэтгэлгийн боломжуудыг судлах',d:false},{t:'Элсэлтийн материалаа бүрдүүлэх',d:false}]},
   {id:uid(),t:'Япон хэл ба магистр',area:'Ирээдүй',steps:[{t:'Хирагана, катакана сурах',d:false},{t:'Токиогийн хэлний сургуулиудыг судлах',d:false},{t:'Японы магистрын хөтөлбөрүүдийг харьцуулах',d:false}]}],
  path:[
   {id:uid(),t:'Замын-Үүд',s:'Өссөн нутаг, эхлэл',w:'',st:'done'},
   {id:uid(),t:'ШУТИС',s:'Электроникоос медиа руу эргэлт',w:'',st:'done'},
   {id:uid(),t:'Сөүл · Шинхан',s:'Солонгос хэлний бэлтгэл',w:'2026',st:'now'},
   {id:uid(),t:'TOPIK 4',s:'Хэлний босгыг давах',w:'',st:'next'},
   {id:uid(),t:'Бакалавр',s:'Медиа, харилцаа, соёл',w:'~2031',st:'far'},
   {id:uid(),t:'Токио',s:'Япон хэл ба магистр',w:'',st:'far'}],
  words:[],docs:[],wwlog:{},wGoalW:500,wordGoal:10,autoSay:true,vrate:.9,voice:{},wlog:{},wDir:"wm",
  journal:[{id:uid(),date:t,mood:'dark',t:'Шинэ ертөнцийн эхлэл',body:'Өнөөдөр өөрийн хувийн орон зайг шинээр бүтээлээ. Бодол, мөрөөдөл, төлөвлөгөө маань цаашид энд нэг дор амьдрах болно.'}],
  notes:[
   {id:uid(),t:'Сэтгэл судлал',body:'Хүний зан чанар, сэтгэлгээ, сэдэл тэмүүллийн тухай цуглуулсан ойлголтууд.',tags:'сэтгэл судлал'},
   {id:uid(),t:'Хиймэл оюун ба бүтээлч хэрэгсэл',body:'Видео, дизайн, бичвэр бүтээхэд туслах шинэ технологиуд.',tags:'технологи, хиймэл оюун'},
   {id:uid(),t:'Медиа ба өгүүлэмж',body:'Кино, видео, визуал өгүүлэмжийн бүтэц, хүнд хүрэх арга.',tags:'медиа'}],
  projects:[
   {id:uid(),t:'Мартагдсан ертөнц',desc:'Эртний соёл иргэншил, мартагдсан түүх, технологи, олон ертөнцийн тухай өгүүлэмж.',status:'active',p:15,next:'Ертөнцийн газрын зураг ба он цагийн шугам'},
   {id:uid(),t:'Видео ба медиа',desc:'Монгол соёл, сэтгэлгээнд тулгуурласан богино видео, визуал өгүүлэмж.',status:'idea',p:5,next:'Анхны богино видеоны санааг боловсруулах'}],
  habits:[{id:uid(),t:'Солонгос хэл · 30 мин',days:{}},{id:uid(),t:'Дасгал эсвэл дугуй',days:{}},{id:uid(),t:'300 үг бичих',days:{}},{id:uid(),t:'Сунгалт · шпагат',days:{}}],
  links:[{id:uid(),t:'TOPIK',url:'https://www.topik.go.kr',cat:'Суралцах'},{id:uid(),t:'Obsidian',url:'https://obsidian.md',cat:'Хэрэгсэл'}],
  pomos:{},
  money:{tx:[],goals:[{id:uid(),t:'Ширээ авах',target:300000,saved:0,ic:'🪑'}],budget:0},fit:{logs:[],body:[],wk:4},dream:[],life:[],capsules:[],people:[]
 };
}
let S=starter();
const SAMPLE=['꿈','세계','기억','노력','이야기','어둠','夢','世界'];
function merge(o){const b=starter();o=migrate(o||{});const r=Object.assign(b,o);['path','words','myQuotes','docs','dream','life','capsules','people'].forEach(k=>{if(!Array.isArray(r[k]))r[k]=b[k]});
 if((o.v||0)<4){r.words=r.words.filter(w=>!(SAMPLE.includes(w.w)&&!w.d));r.v=4}
 r.words.forEach(normW);return r}
/* ===== Үгийн сан: давтамжийн систем ===== */
const BOX=[0,1,2,4,7,15];const BOXN=['Шинэ','1 өдөр','2 өдөр','4 өдөр','7 хоног','Цээжилсэн'];
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return dkey(d)};
const detectL=s=>/[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/.test(s)?'ko':/[\u3040-\u30ff\u4e00-\u9faf]/.test(s)?'ja':/[a-z]/i.test(s)?'en':'ko';
function normW(w){if(w.box==null)w.box=w.k?5:0;if(!w.d)w.d=dkey();if(!w.due)w.due=dkey();if(w.ex==null)w.ex='';if(w.tag==null)w.tag='';if(w.r==null)w.r='';if(!w.l)w.l=detectL(w.w||'');delete w.k;return w}
const mastered=w=>w.box>=5;
const isDue=w=>!mastered(w)&&w.due<=dkey();
function parseLine(l,lang,tag){
 l=l.trim();if(!l)return null;
 let p=l.split(/\s*[|\t]\s*/);
 if(p.length<2)p=l.split(/\s*=\s*|\s+[-–—:]\s+/);
 let w=(p[0]||'').trim(),r='',m='',ex='';
 if(p.length===2){m=p[1]}else if(p.length===3){r=p[1];m=p[2]}else if(p.length>=4){r=p[1];m=p[2];ex=p.slice(3).join(' | ')}
 const par=w.match(/^(.+?)\s*[(（\[](.+?)[)）\]]\s*$/);if(par&&!r){w=par[1];r=par[2]}
 if(!w)return null;
 return normW({id:uid(),w,r:r.trim(),m:m.trim(),ex:ex.trim(),l:lang==='auto'?detectL(w):lang,tag:tag||'',d:dkey(),due:dkey(),box:0,seen:0});
}
function wordStreak(){const ds=new Set(S.words.map(w=>w.d));let n=0,d=new Date();if(!ds.has(dkey(d)))d.setDate(d.getDate()-1);while(ds.has(dkey(d))){n++;d.setDate(d.getDate()-1)}return n}
function wDeck(){const f=ui.wl,m=ui.wm;let L=S.words.filter(w=>!f||w.l===f);
 if(m==='due')L=L.filter(isDue);else if(m==='today')L=L.filter(w=>w.d===dkey());else if(m==='tag')L=L.filter(w=>!mastered(w)&&(w.tag||'')===ui.wtag);else if(m==='day')L=L.filter(w=>w.d===ui.rday);else L=L.filter(w=>!mastered(w));
 return L.sort((a,b)=>(a.seen||0)-(b.seen||0))}

/* ================= ХАДГАЛАЛТ ================= */
let ref=null,lastRev='',saving=false,dirty=false,saveT=null,ro=false;
/* Хадгалалт: үндсэн мэдээлэл нэг баримтад, үгс өдрөөр, тэмдэглэл сараар, мэдлэг тус бүрдээ тусдаа баримтад */
const SPLIT={words:w=>w.d||'x',journal:j=>(j.date||'x').slice(0,7),notes:n=>n.id||'x',docs:d=>d.id||'x',dream:d=>d.id||'x'};
const segOk=b=>String(b).replace(/[^\w\-.~:@+]/g,'_')||'x';
let lastW={},mainSplit=null,colCache={},cloudBytes=0,ready=false,pend=false;
function checkReady(){if(ready)return;if(mainSplit===false||(mainSplit===true&&Object.keys(SPLIT).every(k=>colCache[k]))){ready=true;if(pend){pend=false;flush()}}}
function setSync(m,txt){const el=document.getElementById('sync');el.className='sync '+m;el.querySelector('span').textContent=txt}
/* Төхөөрөмж дээр бичих. Зай дүүрвэл хуучин нөөцүүдийг хуучнаас нь эхэлж чөлөөлнө; тэгээд ч багтахгүй бол чимээгүй өнгөрөхгүй, хэлнэ. */
let lsFull=false;
function persist(){const raw=JSON.stringify(S);
 for(;;){try{localStorage.setItem(KEY,raw);lsFull=false;return true}catch(e){
  const old=Object.keys(localStorage).filter(k=>/^az_bak_/.test(k)).sort()[0];
  if(old){localStorage.removeItem(old);continue}
  if(!lsFull){lsFull=true;setTimeout(()=>toast('⚠ Энэ төхөөрөмжийн хадгалах зай дүүрлээ. Тохиргоо → Экспортоор нөөцлөөрэй'),50)}
  return false}}}
/* Бүх өгөгдлийг солихын өмнөх нөөц. Багтахгүй бол false — тэр үед солих үйлдлийг хийхгүй. */
function bakState(k,raw){try{localStorage.setItem(k,raw||JSON.stringify(S));return true}catch(e){return false}}
const bakOr=()=>bakState('az_bak_import')||(toast('Нөөц хийх зай алга. Эхлээд «⇩ Бүгд · JSON»-оор татаж авна уу'),false);
function save(){persist();clearTimeout(saveT);saveT=setTimeout(flush,700);if(gistOn())gistQueue();if(!HOSTED)lsS('az_sb_dirty','1');if(sb&&sbUser){clearTimeout(sbT);sbT=setTimeout(()=>{sbT=null;sbPush()},1200)}if(typeof pubQueue==='function')pubQueue();if(typeof moAfterSave==='function')moAfterSave()}
function mainState(){const o={...S};for(const k in SPLIT)delete o[k];o.split=1;return o}
function buckets(k){const m={};for(const it of S[k]||[]){const b=segOk(SPLIT[k](it));(m[b]=m[b]||[]).push(it)}const r={};for(const b in m)r[b]=JSON.stringify(m[b]);return r}
async function flush(){
 if(!ref||ro)return;
 if(!ready){pend=true;return}
 if(saving){dirty=true;return}
 saving=true;dirty=false;
 try{
  let bytes=0;
  for(const k in SPLIT){const B=buckets(k),prev=lastW[k]||{};
   for(const b in B){bytes+=B[b].length;if(prev[b]!==B[b]){if(B[b].length>240000)throw {code:'too_big',k};await ref.collection(k).doc(b).set({items:B[b],at:new Date().toISOString()});prev[b]=B[b]}}
   for(const b of Object.keys(prev)){if(!(b in B)){await ref.collection(k).doc(b).delete();delete prev[b]}}
   lastW[k]=prev}
  const ms=JSON.stringify(mainState());bytes+=ms.length;
  if(lastW.main!==ms){const rev=uid();lastRev=rev;await ref.set({state:ms,rev,split:1,at:new Date().toISOString()});lastW.main=ms;mainSplit=true}
  cloudBytes=bytes;setSync('cloud','Үүлэнд хадгалагдсан');
 }catch(e){
  if(e&&e.code==='too_big'){setSync('err','Хэт том');toast(e.k==='words'?'Нэг өдрийн үг хэт олон байна. Зарим үгийг өөр өдөрт шилжүүлээрэй':e.k==='docs'?'Нэг тэмдэглэл/бүлэг хэт урт болжээ. Хоёр хуваана уу':'Нэг сарын тэмдэглэл хэт урт болжээ')}
  else if(e&&e.code==='quota_exceeded'){setSync('err','Сан дүүрсэн');toast('Хадгалах зай дүүрлээ. Хэрэггүй зүйлсээ цэвэрлээрэй')}
  else if(e&&e.code==='invalid_argument'){ro=true;setSync('local','Энэ төхөөрөмжид')}
  else setSync('local','Энэ төхөөрөмжид');
 }
 saving=false;if(dirty)flush();
}
function applyCol(k){
 const qs=colCache[k];if(!qs||mainSplit!==true)return false;
 const prev={},arr=[];
 [...qs.docs].sort((a,b)=>a.id<b.id?-1:1).forEach(d=>{const it=(d.data()||{}).items;if(typeof it!=='string')return;prev[d.id]=it;try{arr.push(...JSON.parse(it))}catch(e){}});
 lastW[k]=prev;
 if(k==='notes')arr.sort((a,b)=>(b.id||'')<(a.id||'')?-1:1);
 if(JSON.stringify(S[k])===JSON.stringify(arr))return false;
 S[k]=k==='words'?arr.map(normW):arr;return true;
}
function refresh(){persist();applyPrefs();if(!modalOpen()&&!typing()&&!(ui.sess&&cur()==='words'))route()}
async function initStore(){
 let had=false;sbOwner();
 try{const s=localStorage.getItem(KEY);if(s){S=merge(JSON.parse(s));had=true}}catch(e){}
 if(!had)sbFresh=JSON.stringify(S);
 applyPrefs();route();setSync('local','Энэ төхөөрөмжид');
 if(!(window.claude&&claude.use)){sbInit();if(gistOn())gistSync();return}
 try{
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  if(!db||!user)return;
  const id=await user.id();if(!id)return;
  ref=db.doc('data/users/'+id+'/workspace');
  let first=true;
  const timer=setTimeout(()=>setSync('local','Үүлтэй холбогдож чадсангүй'),10000);
  ref.onSnapshot(snap=>{
   if(!snap.metadata.fromCache)clearTimeout(timer);
   if(snap.exists){
    const d=snap.data();
    if(d&&d.rev!==lastRev&&!snap.metadata.hasPendingWrites){
     try{const st=JSON.parse(d.state);lastRev=d.rev;
      if(st.split){mainSplit=true;const keep={};for(const k in SPLIT)keep[k]=S[k];S=merge({...st,...keep});lastW.main=d.state;for(const k in SPLIT)applyCol(k)}
      else{mainSplit=false;S=merge(st);lastW={};setTimeout(flush,300)} /* хуучин нэг баримтын хэлбэрээс шинэ рүү шилжүүлнэ */
      checkReady();refresh()}catch(e){}
    }
    if(!snap.metadata.fromCache)setSync('cloud','Үүлэнд хадгалагдсан');
   }else if(first&&!snap.metadata.fromCache){mainSplit=false;checkReady();if(had)flush()}
   if(!snap.metadata.fromCache)first=false;
  },e=>{clearTimeout(timer);setSync('local','Энэ төхөөрөмжид')});
  for(const k in SPLIT){
   ref.collection(k).onSnapshot(qs=>{if(qs.metadata.hasPendingWrites||qs.metadata.fromCache&&mainSplit!==true)return;colCache[k]=qs;const ch=applyCol(k);checkReady();if(ch)refresh()},e=>{});
  }
 }catch(e){}
}
