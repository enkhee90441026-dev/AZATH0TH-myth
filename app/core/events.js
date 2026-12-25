/* AZATH0TH · Миний Ертөнц — Гарын товчлол, оролт, чирж зөөх
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* Солонгос (IME) бичиж байхад дарсан Enter зөвхөн үсгийг тогтооно: маягт давхар илгээгдэхгүй.
   Safari compositionend-ийн дараа keyCode 229-тэй Enter илгээдэг тул хоёуланг нь шалгана. */
window.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229))e.stopPropagation()},true);
/* гарын үйлдэл */
document.addEventListener('keydown',e=>{
 const el=e.target;
 if(e.key==='Enter'&&el.id==='qc'&&el.value.trim()){
  const v=el.value.trim(),ty=$('#qcT').value;
  if(ty==='task'){S.tasks.unshift({id:uid(),t:v,col:'todo',tag:'',due:''});toast('Даалгавар нэмэгдлээ')}
  else if(ty==='note'){S.notes.unshift({id:uid(),t:v,body:'',tags:'санаа'});toast('Санаа хадгалагдлаа')}
  else{S.links.push({id:uid(),t:v.replace(/^https?:\/\//,'').split('/')[0],url:v,cat:'Шинэ'});toast('Холбоос нэмэгдлээ')}
  save();route();setTimeout(()=>{const q=$('#qc');if(q){q.focus();$('#qcT').value=ty}},20);return;
 }
 if(e.key==='Enter'&&el.id==='dayAdd'){e.preventDefault();A.dayAdd();return}
 if(e.key==='Enter'&&el.id==='myQ'&&el.value.trim()){S.myQuotes.push({id:uid(),t:el.value.trim()});save();route();toast('Ишлэл нэмэгдлээ');setTimeout(()=>{const n=$('#myQ');n&&n.focus()},20);return}
 if(e.key==='Enter'&&el.dataset.step&&el.value.trim()){find('goals',el.dataset.step).steps.push({t:el.value.trim(),d:false});save();const id=el.dataset.step;route();const n=document.querySelector(`[data-step="${id}"]`);n&&n.focus();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();return}
 if(e.key==='Escape'){closeModal();closePal();return}
 if(!/INPUT|TEXTAREA|SELECT/.test(el.tagName)&&!modalOpen()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(/^[0-9]$/.test(e.key)){const n=NAV[(+e.key+9)%10];if(n)go(n[0])}
  else if(e.key==='n'||e.key==='N'){e.preventDefault();A.newTask()}
  else if(e.key==='j'||e.key==='J'){e.preventDefault();A.newJournal()}
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='jq'||e.target.id==='nq'){const id=e.target.id,pos=e.target.selectionStart;ui[id]=e.target.value;route();const n=$('#'+id);n.focus();n.setSelectionRange(pos,pos)}
});

/* чирж зөөх */
function wireDnD(){
 document.querySelectorAll('.tk').forEach(c=>{c.ondragstart=e=>{e.dataTransfer.setData('text/plain',c.dataset.tid);c.classList.add('dragging')};c.ondragend=()=>c.classList.remove('dragging')});
 document.querySelectorAll('.col').forEach(col=>{
  col.ondragover=e=>{e.preventDefault();col.classList.add('over')};
  col.ondragleave=()=>col.classList.remove('over');
  col.ondrop=e=>{e.preventDefault();col.classList.remove('over');const t=find('tasks',e.dataTransfer.getData('text/plain'));if(t&&t.col!==col.dataset.c){t.col=col.dataset.c;save();route()}};
 });
}
