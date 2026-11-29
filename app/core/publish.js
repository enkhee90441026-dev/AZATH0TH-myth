/* AZATH0TH · Миний Ертөнц — Портфолиод нийтлэх
   «Портфолиод харуулах» гэж тэмдэглэсэн Зохиол, Хуудас, Мөрөөдлийг public_items хүснэгт рүү,
   Тохиргооноос сонгосон тоог public_stats руу хуулна. Портфолио (/) эдгээрийг anon эрхээр уншина. */
const PUB_STATS={
 ww:['Бичсэн үг',()=>Object.values(S.wwlog||{}).reduce((a,b)=>a+(+b||0),0)],
 proj:['Дуусгасан төсөл',()=>S.projects.filter(p=>p.status==='done').length],
 journal:['Тэмдэглэл',()=>S.journal.length],
 pages:['Мэдлэгийн хуудас',()=>S.notes.filter(n=>!n.trashed).length],
 dreams:['Мөрөөдөл',()=>(S.dream||[]).filter(x=>x.type==='goal').length],
};
const PUB_KINDS={proj:'projects',page:'notes',dream:'dream',moment:'journal'};
function pubItems(){
 const out=[];
 S.projects.forEach((p,i)=>{if(p.pub)out.push({id:'proj_'+p.id,kind:'writing',title:p.t||'',body:p.desc||'',cover:'',sort:i})});
 S.notes.forEach((n,i)=>{if(n.pub&&!n.trashed)out.push({id:'page_'+n.id,kind:'page',title:((n.icon?n.icon+' ':'')+(n.t||'')).trim(),body:n.body||'',cover:'',sort:1000+i})});
 (S.dream||[]).forEach((d,i)=>{if(d.pub)out.push({id:'dream_'+d.id,kind:'dream',title:d.t||'',body:[d.why,d.s?'— '+d.s:'',d.by?'⏳ '+d.by:''].filter(Boolean).join('\n\n'),cover:d.type==='img'&&d.src&&d.src.length<450000?d.src:'',sort:2000+i})});
 S.journal.forEach((j,i)=>{if(j.pub&&!j.locked)out.push({id:'moment_'+j.id,kind:'moment',title:j.t||fmtD(j.date),body:j.body||'',cover:j.pubCover||'',sort:3000+i})});
 return out;
}
/* Нийтлэх мөчийн эхний зургийг хувийн bucket-аас нийтийн «public» bucket руу хуулна */
async function pubCovers(){let ch=false;
 for(const j of S.journal){const ph=j.pub&&!j.locked&&Array.isArray(j.photos)&&j.photos[0];if(!ph){if(j.pubCover&&!j.pub){delete j.pubCover;delete j.pubCoverOf;ch=true}continue}
  const src=ph.t||ph.p;if(j.pubCoverOf===src&&j.pubCover)continue;
  try{const b=await mediaBlob(src);if(!b)continue;const key=sbUser.id+'/moments/'+j.id+'.'+(b.type==='image/jpeg'?'jpg':'webp');
   const {error}=await sb.storage.from('public').upload(key,b,{contentType:b.type||'image/webp',upsert:true});if(error)throw error;
   j.pubCover=sb.storage.from('public').getPublicUrl(key).data.publicUrl+'?v='+Date.now();j.pubCoverOf=src;ch=true}catch(e){}}
 /* Нийтлэхээ больсон эсвэл түгжсэн мөчийн нийтийн зургийг устгана */
 try{const keep=new Set(S.journal.filter(j=>j.pub&&!j.locked&&j.pubCover).map(j=>j.id));
  const {data}=await sb.storage.from('public').list(sbUser.id+'/moments',{limit:1000});
  const rm=(Array.isArray(data)?data:[]).filter(o=>o&&o.name&&!keep.has(o.name.replace(/\.\w+$/,''))).map(o=>sbUser.id+'/moments/'+o.name);
  if(rm.length)await sb.storage.from('public').remove(rm)}catch(e){}
 if(ch)try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
 return ch}
function pubStatsRows(){return (S.pubStats||[]).filter(k=>PUB_STATS[k]).map((k,i)=>({key:k,label:PUB_STATS[k][0],value:String(PUB_STATS[k][1]()),sort:i}))}
let pubT=null,pubErr='',pubBusy=false,pubAgain=false;
function pubQueue(){if(!sb||!sbUser)return;clearTimeout(pubT);pubT=setTimeout(()=>pubSync(),3000)}
async function pubSync(force){
 if(!sb||!sbUser)return false;if(pubBusy){pubAgain=true;return false}
 const items=pubItems(),stats=pubStatsRows(),sig=JSON.stringify([items,stats]);
 if(!force&&sig===lsG('az_pub_sig'))return true;
 pubBusy=true;const me=sbUser.id;
 try{
  if(await pubCovers()){const it2=pubItems();items.splice(0,items.length,...it2);if(typeof sbPush==='function')sbPush()}
  if(items.length){const {error}=await sb.from('public_items').upsert(items.map(x=>({...x,user_id:me})));if(error)throw error}
  let q=sb.from('public_items').delete().eq('user_id',me);
  if(items.length)q=q.not('id','in','('+items.map(x=>'"'+x.id+'"').join(',')+')');
  {const {error}=await q;if(error)throw error}
  if(stats.length){const {error}=await sb.from('public_stats').upsert(stats.map(x=>({...x,user_id:me})),{onConflict:'user_id,key'});if(error)throw error}
  let q2=sb.from('public_stats').delete().eq('user_id',me);
  if(stats.length)q2=q2.not('key','in','('+stats.map(x=>'"'+x.key+'"').join(',')+')');
  {const {error}=await q2;if(error)throw error}
  lsS('az_pub_sig',sig);pubErr='';
 }catch(e){pubErr='Портфолиод нийтэлж чадсангүй'+(e&&e.message?' ('+e.message+')':'')}
 pubBusy=false;if(pubAgain){pubAgain=false;pubSync()}
 return !pubErr;
}
function pubBtn(kind,o){return `<button class="btn sm ${o.pub?'red':''}" data-a="pubT" data-id="${kind}:${o.id}" title="Портфолиод харуулах">${o.pub?'◈ Портфолиод харагдаж байна':'◇ Портфолиод харуулах'}</button>`}
function pubPanel(){
 if(HOSTED)return '';
 const items=pubItems(),sel=S.pubStats||[];
 return `<div class="pn studs"><h3><span class="g">◈</span>Портфолио</h3>
  <p class="muted" style="font-size:12.5px;margin-top:0">Зохиол, Хуудас, Мөрөөдөл, Дурсамжийн дээрх <b>«◇ Портфолиод харуулах»</b> товчоор сонгосон зүйлс портфолио сайт дээр автоматаар гарна. Доороос портфолиогийн нүүрэнд харуулах тоогоо сонго.</p>
  ${Object.entries(PUB_STATS).map(([k,[l,f]])=>`<div class="sw"><div>${l}<small>Одоо: ${(+f()).toLocaleString()}</small></div><input type="checkbox" class="tog" data-ch="pubStat" data-id="${k}" ${sel.includes(k)?'checked':''}></div>`).join('')}
  <div class="sw"><div>Нийтэлсэн зүйл<small>${sbUser?(pubErr?esc(pubErr):'Нэвтэрсэн · автоматаар шинэчлэгдэнэ'):'Supabase-ээр нэвтэрсэн үед нийтлэгдэнэ'}</small></div><span class="tag hot">${items.length}</span></div>
  ${sbUser?`<button class="btn" data-a="pubNow">Одоо нийтлэх</button>`:''}
 </div>`;
}
Object.assign(A,{
 pubT:id=>{const [k,oid]=String(id).split(':');const arr=PUB_KINDS[k];const o=arr&&(S[arr]||[]).find(x=>x.id===oid);if(!o)return;
  o.pub=!o.pub;save();route();toast(o.pub?(sbUser?'Портфолиод нэмэгдлээ':'Тэмдэглэлээ. Supabase-ээр нэвтэрсэн үед портфолиод гарна'):'Портфолиогоос хасагдлаа')},
 pubStat:(id,el)=>{const s=new Set(S.pubStats||[]);el.checked?s.add(id):s.delete(id);S.pubStats=Object.keys(PUB_STATS).filter(k=>s.has(k));save()},
 pubNow:async()=>{toast('Нийтэлж байна…');const ok=await pubSync(true);toast(ok?'Портфолио шинэчлэгдлээ':pubErr);route()},
});
