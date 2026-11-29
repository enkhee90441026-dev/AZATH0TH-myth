/* AZATH0TH · Миний Ертөнц — Нийтлэг туслахууд: esc, toast, огноо, форм цонх
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= ТУСЛАХ ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2000)}
const modalOpen=()=>$('#ov').classList.contains('show')||$('#palOv').classList.contains('show');
const typing=()=>document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
function fmtD(k){if(!k)return'';const [y,m,d]=k.split('-');return `${+m}/${+d}`}
function mnDate(d=new Date()){return `${d.getFullYear()} оны ${d.getMonth()+1}-р сарын ${d.getDate()}, ${WD[d.getDay()]} гараг`}
function gprog(g){if(!g.steps.length)return 0;return Math.round(g.steps.filter(s=>s.d).length/g.steps.length*100)}
function streak(h){let n=0,d=new Date();if(!h.days[dkey(d)])d.setDate(d.getDate()-1);while(h.days[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n}
function confirmDel(btn,fn){if(btn.classList.contains('danger')){fn()}else{const o=btn.textContent;btn.classList.add('danger');btn.textContent=btn.classList.contains('btn')?'Дахин дарж баталгаажуул':'?';setTimeout(()=>{if(btn.isConnected){btn.classList.remove('danger');btn.textContent=o}},2400)}}
const allQuotes=()=>[...QUOTES,...S.myQuotes.map(q=>[q.t,q.s||'Миний үг'])];
const todayQuote=()=>{const Q=allQuotes();return Q[(dayNo()+S.quoteIx)%Q.length]};

/* modal form */
let formSave=null;
function openForm(title,fields,vals,onSave,onDel){
 formSave=onSave;
 $('#md').innerHTML=`<h3>${esc(title)}</h3><form id="fm">${fields.map(f=>{
  const v=vals[f.k]??'';let inp;
  if(f.type==='textarea')inp=`<textarea class="ta" name="${f.k}" ${f.ph?`placeholder="${esc(f.ph)}"`:''}>${esc(v)}</textarea>`;
  else if(f.type==='select')inp=`<select class="sel" name="${f.k}">${f.opts.map(([a,b])=>`<option value="${esc(a)}"${a==v?' selected':''}>${esc(b)}</option>`).join('')}</select>`;
  else if(f.type==='range')inp=`<div class="row"><input type="range" name="${f.k}" min="0" max="100" step="5" value="${+v||0}" style="flex:1;accent-color:var(--acc)" oninput="this.nextElementSibling.textContent=this.value+'%'"><b style="font-family:var(--mono);width:44px">${+v||0}%</b></div>`;
  else inp=`<input class="in" name="${f.k}" type="${f.type||'text'}" value="${esc(v)}" ${f.ph?`placeholder="${esc(f.ph)}"`:''}>`;
  return `<div class="fld"><label class="lbl">${esc(f.label)}</label>${inp}</div>`}).join('')}
  <div class="acts">${onDel?'<button type="button" class="btn ghost" id="fmD">Устгах</button>':''}<span class="sp"></span><button type="button" class="btn" id="fmX">Болих</button><button class="btn red">Хадгалах</button></div></form>`;
 $('#ov').classList.add('show');
 const first=$('#fm [name]');if(first&&matchMedia('(pointer:fine)').matches)setTimeout(()=>first.focus(),40);
 $('#fmX').onclick=closeModal;
 if(onDel)$('#fmD').onclick=e=>confirmDel(e.target,()=>{onDel();closeModal();save();route();toast('Устгагдлаа')});
 $('#fm').onsubmit=e=>{e.preventDefault();const o={};new FormData(e.target).forEach((v,k)=>o[k]=typeof v==='string'?v.trim():v);if(fields[0]&&!fields[0].opt&&!o[fields[0].k]){toast('Эхний талбарыг бөглөнө үү');return}formSave(o);closeModal();save();route()};
}
function closeModal(){$('#ov').classList.remove('show')}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeModal()});
