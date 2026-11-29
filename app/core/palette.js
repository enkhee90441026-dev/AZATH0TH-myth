/* AZATH0TH · Миний Ертөнц — Командын цонх (Ctrl/⌘+K)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* командын цонх */
let palIx=0,palItems=[];
const CMDS=()=>[
 ...NAV.map(([k,g,l])=>({g,l:l+' хэсэг рүү очих',f:()=>go(k)})),
 {g:'+',l:'Шинэ даалгавар',f:A.newTask},{g:'☾',l:'Шинэ тэмдэглэл',f:()=>A.newJournal()},{g:'❖',l:'Шинэ мэдлэг',f:A.newNote},
 {g:'☩',l:'Шинэ зорилго',f:A.newGoal},{g:'◈',l:'Шинэ төсөл',f:A.newProj},{g:'↗',l:'Шинэ холбоос',f:A.newLink},
 {g:'⏱',l:'Төвлөрлийн таймер эхлүүлэх',f:()=>{go('home');setTimeout(()=>{if(!pomo.run)pomoToggle()},60)}},
 ...[['blood','Цусан улаан'],['bruise','Нил ягаан'],['venom','Хорт ногоон'],['chrome','Мөнгөлөг']].map(([k,l])=>({g:'◐',l:'Өнгө: '+l,f:()=>A.theme(k)})),
 ...S.tasks.filter(t=>t.col!=='done').map(t=>({g:'✠',l:t.t,f:()=>A.editTask(t.id)})),
 ...S.journal.map(j=>({g:'☾',l:j.t,f:()=>A.editJournal(j.id)})),
 ...S.notes.map(n=>({g:'❖',l:n.t,f:()=>A.editNote(n.id)})),
];
function openPal(){$('#palOv').classList.add('show');$('#palIn').value='';palIx=0;drawPal();setTimeout(()=>$('#palIn').focus(),30)}
function closePal(){$('#palOv').classList.remove('show')}
function drawPal(){const q=$('#palIn').value.toLowerCase();palItems=CMDS().filter(c=>c.l.toLowerCase().includes(q)).slice(0,12);palIx=Math.min(palIx,Math.max(0,palItems.length-1));$('#palList').innerHTML=palItems.map((c,i)=>`<li class="${i===palIx?'on':''}" data-i="${i}"><span class="g">${c.g}</span>${esc(c.l)}</li>`).join('')||'<li class="muted">Илэрц олдсонгүй</li>'}
$('#palIn').addEventListener('input',()=>{palIx=0;drawPal()});
$('#palIn').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){palIx=Math.min(palIx+1,palItems.length-1);drawPal();e.preventDefault()}else if(e.key==='ArrowUp'){palIx=Math.max(palIx-1,0);drawPal();e.preventDefault()}else if(e.key==='Enter'&&palItems[palIx]){const c=palItems[palIx];closePal();c.f()}});
$('#palList').addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li){const c=palItems[+li.dataset.i];closePal();c.f()}});
$('#palOv').addEventListener('click',e=>{if(e.target.id==='palOv')closePal()});
$('#palBtn').onclick=openPal;
