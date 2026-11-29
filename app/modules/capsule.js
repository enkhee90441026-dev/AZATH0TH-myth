/* AZATH0TH · Миний Ертөнц — Цаг хугацааны капсул
   Ирээдүйн өөртөө захидал (бичвэр, зураг, дуу) бичээд нээгдэх огноог тавина. Тэр өдөр хүртэл зөвхөн
   «🔒 <огноо> хүртэл» гэж харагдана. Нээгдэх өдөр нүүр хуудсанд мэдэгдэл гарна.
   Анхаар: энэ нь нүдэнд харагдуулахгүй байх «битүүмжлэл» юм — өгөгдөл таны төхөөрөмж, үүлэнд хадгалагдсан хэвээр. */
Object.assign(ui,{capDraft:null});
const capOpen=c=>c.openAt<=TODAY();
const capDays=c=>Math.ceil((new Date(c.openAt+'T00:00')-new Date(TODAY()+'T00:00'))/864e5);
function capComposer(){const c=ui.capDraft,ph=c.photos||[],rec=ui.moRec&&ui.moRec.id===c.id,min=dkey(new Date(Date.now()+864e5));
 return `<div class="pn studs cap-new"><h3><span class="g">✉</span>Ирээдүйн өөртөө захидал</h3>
  <div class="row" style="gap:8px;flex-wrap:wrap"><input class="in" id="capT" value="${esc(c.t||'')}" placeholder="Гарчиг (заавал биш)" style="flex:2;min-width:180px">
   <label class="lbl" style="display:flex;align-items:center;gap:6px">Нээгдэх огноо <input class="in" id="capD" type="date" min="${min}" value="${esc(c.openAt||'')}" style="width:auto"></label></div>
  <textarea class="ta" id="capB" style="min-height:220px;margin-top:10px" placeholder="Хайрт ирээдүйн би…">${esc(c.body||'')}</textarea>
  <div class="lbl" style="margin:12px 0 6px">📷 Зураг · ${ph.length}</div>
  <div class="mo-ph">${ph.map((p,i)=>`<div class="mo-th"><img data-mp="${esc(p.t||p.p)}" alt=""><button class="ib" data-a="capPhDel" data-id="${i}">✕</button></div>`).join('')}<label class="mo-add"><input type="file" id="capImg" accept="image/*" multiple hidden><span>＋</span><small>Зураг</small></label></div>
  <div class="lbl" style="margin:6px 0">🎙 Дуу</div>
  ${c.audio?`${waveHTML(c.audio,c.id)}<button class="btn sm ghost" data-a="capAudDel">Устгах</button>`:rec?`<div class="mo-rec"><i></i><b id="moRecT">0:00</b><button class="btn sm red" data-a="moRecStop">■ Зогсоох</button></div>`:`<button class="btn" data-a="capRec">🎙 Бичиж эхлэх</button>`}
  <div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn red" data-a="capSeal">🔒 Битүүмжлэх</button><button class="btn ghost" data-a="capCancel">Болих</button></div>
  <p class="muted" style="font-size:11.5px;margin:10px 0 0">Битүүмжилсний дараа нээгдэх өдөр хүртэл агуулгыг нь харах, засах боломжгүй.</p></div>`}
function capCard(c){
 if(!capOpen(c))return `<div class="pn cap-c sealed"><div class="cap-wax">✉</div><b>🔒 ${esc(c.openAt)} хүртэл</b><small class="muted">${capDays(c).toLocaleString()} хоног үлдлээ · ${esc(fmtD((c.created||'').slice(0,10)))}-нд бичсэн</small></div>`;
 const ph=c.photos||[];
 return `<div class="pn studs cap-c open ${c.seen?'':'fresh'}"><div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><span class="tag hot">✉ ${esc(fmtD(c.openAt))}-нд нээгдсэн</span><small class="muted">${esc(fmtD((c.created||'').slice(0,10)))}-нд бичсэн</small></div>
  <h3>${esc(c.t||'Ирээдүйн өөртөө')}</h3><div class="md-view">${md(c.body||'',null)}</div>
  ${ph.length?`<div class="mo-ph" style="margin-top:10px">${ph.map(p=>`<div class="mo-th"><img data-mp="${esc(p.t||p.p)}" alt=""></div>`).join('')}</div>`:''}
  ${c.audio?waveHTML(c.audio,c.id):''}
  <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm ghost" data-a="capDel" data-id="${c.id}">Устгах</button></div></div>`}
V.capsule=()=>{const L=[...(S.capsules||[])].sort((a,b)=>a.openAt.localeCompare(b.openAt));const op=L.filter(capOpen).reverse(),sl=L.filter(c=>!capOpen(c));
 (S.capsules||[]).forEach(c=>{if(capOpen(c)&&!c.seen){c.seen=true;setTimeout(save,50)}});
 return head('capsule','Ирээдүйд илгээх','Капсул','Өнөөдрийн өөрөөсөө ирээдүйн өөртөө захидал. Тавьсан өдөр нь хүртэл битүүмжлэгдэнэ.',ui.capDraft?'':`<button class="btn red" data-a="capNew">+ Шинэ капсул</button>`)+
 (ui.capDraft?capComposer():'')+
 (sl.length?`<div class="lbl" style="margin:6px 0 8px">Битүүмжлэгдсэн · ${sl.length}</div><div class="cap-grid">${sl.map(capCard).join('')}</div>`:'')+
 (op.length?`<div class="lbl" style="margin:18px 0 8px">Нээгдсэн · ${op.length}</div>${op.map(capCard).join('')}`:'')+
 (!L.length&&!ui.capDraft?'<div class="empty">Капсул алга. «+ Шинэ капсул» дарж ирээдүйн өөртөө захидал бичээрэй.</div>':'')};
function capFresh(){return (S.capsules||[]).filter(c=>capOpen(c)&&!c.seen)}
function capSaveDraft(){const c=ui.capDraft;if(!c)return;const t=$('#capT'),d=$('#capD'),b=$('#capB');if(t)c.t=t.value.trim();if(d)c.openAt=d.value;if(b)c.body=b.value}
Object.assign(A,{
 capNew:()=>{ui.capDraft={id:uid(),t:'',body:'',openAt:'',photos:[],audio:null};route()},
 capCancel:(_,b)=>confirmDel(b,()=>{const c=ui.capDraft;if(c){(c.photos||[]).forEach(p=>{mediaDel(p.p);mediaDel(p.t)});if(c.audio)mediaDel(c.audio.p)}ui.capDraft=null;route()}),
 capRec:()=>{capSaveDraft();moRecStart(ui.capDraft)},
 capAudDel:()=>{capSaveDraft();const c=ui.capDraft;if(c.audio)mediaDel(c.audio.p);c.audio=null;route()},
 capPhDel:i=>{capSaveDraft();const p=ui.capDraft.photos.splice(+i,1)[0];if(p){mediaDel(p.p);mediaDel(p.t)}route()},
 capSeal:()=>{capSaveDraft();const c=ui.capDraft;if(!c.openAt||c.openAt<=TODAY()){toast('Ирээдүйн огноо сонгоно уу');return}
  if(!c.body.trim()&&!c.photos.length&&!c.audio){toast('Захидлаа бичнэ үү');return}
  S.capsules=S.capsules||[];S.capsules.push({...c,created:new Date().toISOString(),seen:false});ui.capDraft=null;save();route();toast('🔒 '+c.openAt+' хүртэл битүүмжлэгдлээ')},
 capDel:(id,b)=>confirmDel(b,()=>{const c=S.capsules.find(x=>x.id===id);if(c){(c.photos||[]).forEach(p=>{mediaDel(p.p);mediaDel(p.t)});if(c.audio)mediaDel(c.audio.p)}S.capsules=S.capsules.filter(x=>x.id!==id);save();route()}),
});
document.addEventListener('input',e=>{if(['capT','capD','capB'].includes(e.target.id))capSaveDraft()});
document.addEventListener('change',async e=>{if(e.target.id!=='capImg')return;capSaveDraft();const c=ui.capDraft,fs=[...e.target.files].filter(f=>/^image\//.test(f.type));if(!c||!fs.length)return;
 for(const f of fs.slice(0,12)){try{const big=await compressImg(f,1600,.82),th=await compressImg(f,480,.75),k=uid();const p=`m/cap/${c.id}/${k}.${big.ext}`,tp=`m/cap/${c.id}/${k}_t.${th.ext}`;
  await mediaPut(p,big.blob);await mediaPut(tp,th.blob);c.photos.push({p,t:tp,w:big.w,h:big.h})}catch(err){toast('Нэг зургийг уншиж чадсангүй')}}route()});
