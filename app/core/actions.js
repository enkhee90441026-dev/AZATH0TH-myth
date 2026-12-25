/* AZATH0TH · Миний Ертөнц — UI төлөв, формын талбарууд, үндсэн үйлдлүүд (A)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= ҮЙЛДЛҮҮД ================= */
const ui={tag:'',ntag:'',jq:'',nq:'',wl:'',wm:'due',wtag:'',wlt:'',wq:'',wLang:'auto',wTag:'',wt:'learn',sess:null,wday:'',rday:'',tDay:'',rM:false,imgs:[],scan:[],scanning:false,scanErr:'',scanCtl:null,filling:false,test:null,tScope:'m',tN:10,flip:false,showR:false,pi:0};
const taskF=[{k:'t',label:'Даалгавар',ph:'Юу хийх вэ?'},{k:'tag',label:'Шошго',ph:'хэл, бүтээл, гэр…'},{k:'due',label:'Дуусгах хугацаа',type:'date'},{k:'col',label:'Төлөв',type:'select',opts:COLS}];
const jF=[{k:'t',label:'Гарчиг',ph:'Өнөөдрийн бүлгийн нэр'},{k:'date',label:'Огноо',type:'date'},{k:'mood',label:'Сэтгэл санаа',type:'select',opts:Object.entries(MOODS).map(([k,v])=>[k,v[0]+'  '+v[1]])},{k:'body',label:'Бодол',type:'textarea',ph:'Өнөөдөр юу болов, юу мэдэрсэн бэ…'}];
const nF=[{k:'t',label:'Сэдэв'},{k:'body',label:'Агуулга',type:'textarea'},{k:'tags',label:'Шошго (таслалаар тусгаарлана)',ph:'философи, хэл'}];
const pF=[{k:'t',label:'Төслийн нэр'},{k:'desc',label:'Тайлбар',type:'textarea'},{k:'status',label:'Төлөв',type:'select',opts:Object.entries(PSTAT)},{k:'p',label:'Явц',type:'range'},{k:'next',label:'Дараагийн алхам'}];
const wF=[{k:'w',label:'Үг',ph:'학교'},{k:'r',label:'Дуудлага',ph:'хаггё'},{k:'m',label:'Монгол утга',ph:'Сургууль'},{k:'ex',label:'Жишээ өгүүлбэр',ph:'학교에 가요.'},{k:'tag',label:'Сэдэв / хичээл',ph:'3-р хичээл'},{k:'l',label:'Хэл',type:'select',opts:Object.entries(LANGS)}];
const sF=[{k:'t',label:'Цэгийн нэр',ph:'Токио'},{k:'s',label:'Тайлбар',ph:'Япон хэл ба магистр'},{k:'w',label:'Хэзээ',ph:'2031'},{k:'st',label:'Төлөв',type:'select',opts:Object.entries(PATHST)}];
const find=(arr,id)=>S[arr].find(x=>x.id===id);
const del=(arr,id)=>{S[arr]=S[arr].filter(x=>x.id!==id);save();route()};
const A={
 pal:()=>openPal(),
 newTask:()=>openForm('Шинэ даалгавар',taskF,{col:'todo'},o=>S.tasks.unshift({id:uid(),...o})),
 editTask:id=>{const t=find('tasks',id);openForm('Даалгавар засах',taskF,t,o=>Object.assign(t,o),()=>{S.tasks=S.tasks.filter(x=>x.id!==id)})},
 delTask:(id,b)=>confirmDel(b,()=>del('tasks',id)),
 mv:(id,b)=>{const t=find('tasks',id);const i=COLS.findIndex(c=>c[0]===t.col)+(+b.dataset.d);if(COLS[i]){t.col=COLS[i][0];save();route()}},
 clearDone:()=>{const n=S.tasks.filter(t=>t.col==='done').length;if(!n){toast('Дууссан ажил алга');return}S.tasks=S.tasks.filter(t=>t.col!=='done');save();route();toast(`Дууссан ${n} ажлыг цэвэрлэлээ`)},
 doneTask:id=>{const t=find('tasks',id);t.col='done';save();toast('Дууслаа ✠ Сайн байна');setTimeout(route,350)},
 tagF:id=>{ui.tag=id;route()},
 focus:(_,el)=>{S.focus=el.value;save()},
 name:(_,el)=>{S.name=el.value.trim()||'AZATH0TH';save()},
 nextQuote:()=>{S.quoteIx++;save();route()},
 newGoal:()=>openForm('Шинэ зорилго',[{k:'t',label:'Зорилго'},{k:'area',label:'Чиглэл',ph:'Хэл, боловсрол, санхүү…'}],{},o=>S.goals.push({id:uid(),...o,steps:[]})),
 editGoal:id=>{const g=find('goals',id);openForm('Зорилго засах',[{k:'t',label:'Зорилго'},{k:'area',label:'Чиглэл'}],g,o=>Object.assign(g,o))},
 delGoal:(id,b)=>confirmDel(b,()=>del('goals',id)),
 step:id=>{const [g,i]=id.split(':');const G=find('goals',g);G.steps[i].d=!G.steps[i].d;save();route();if(gprog(G)===100)toast('Зорилго биеллээ ✠ Баяр хүргэе!')},
 delStep:id=>{const [g,i]=id.split(':');find('goals',g).steps.splice(i,1);save();route()},
 newStop:()=>openForm('Замд шинэ цэг нэмэх',sF,{st:'far'},o=>S.path.push({id:uid(),...o})),
 editStop:id=>{const p=find('path',id);openForm('Замын цэг засах',sF,p,o=>{if(o.st==='now')S.path.forEach(x=>{if(x.st==='now'&&x!==p)x.st='done'});Object.assign(p,o)},()=>{S.path=S.path.filter(x=>x.id!==id)})},
 newJournal:(id)=>openForm('Шинэ тэмдэглэл',jF,{date:TODAY(),mood:'calm',t:id==='prompt'?PROMPTS[(dayNo()+ui.pi)%PROMPTS.length]:''},o=>S.journal.push({id:uid(),...o})),
 editJournal:id=>{const j=find('journal',id);openForm('Тэмдэглэл',jF,j,o=>Object.assign(j,o),()=>{S.journal=S.journal.filter(x=>x.id!==id)})},
 nextPrompt:()=>{ui.pi++;route()},
 newNote:()=>openForm('Шинэ мэдлэг',nF,{},o=>S.notes.unshift({id:uid(),...o})),
 editNote:id=>{const n=find('notes',id);openForm('Мэдлэг засах',nF,n,o=>Object.assign(n,o),()=>{S.notes=S.notes.filter(x=>x.id!==id)})},
 ntagF:id=>{ui.ntag=id;route()},
 newProj:()=>openForm('Шинэ төсөл',pF,{status:'idea',p:0},o=>S.projects.push({id:uid(),...o,p:+o.p})),
 editProj:id=>{const p=find('projects',id);openForm('Төсөл засах',pF,p,o=>Object.assign(p,o,{p:+o.p}))},
 delProj:(id,b)=>confirmDel(b,()=>del('projects',id)),
 wGoalW:(_,el)=>{S.wGoalW=Math.max(50,+el.value||500);save()},
 newHabit:()=>openForm('Шинэ хэвшил',[{k:'t',label:'Хэвшил',ph:'Жишээ нь: 20 минут ном унших'}],{},o=>S.habits.push({id:uid(),t:o.t,days:{}})),
 hab:id=>{const [h,k]=id.split('|');const H=find('habits',h);if(H.days[k])delete H.days[k];else H.days[k]=1;save();route()},
 delHabit:(id,b)=>confirmDel(b,()=>del('habits',id)),
 newLink:()=>openForm('Шинэ холбоос',[{k:'t',label:'Нэр'},{k:'url',label:'Хаяг (URL)',ph:'https://'},{k:'cat',label:'Ангилал',ph:'Суралцах, хэрэгсэл, хөгжим…'}],{},o=>S.links.push({id:uid(),...o})),
 delLink:(id,b)=>confirmDel(b,()=>del('links',id)),
 delQ:id=>del('myQuotes',id),
 theme:id=>{S.theme=id;applyPrefs();save();route()},
 glitch:(_,el)=>{S.glitch=el.checked;applyPrefs();save()},
 drips:(_,el)=>{S.drips=el.checked;applyPrefs();save()},
 fxT:(_,el)=>{S.fx=el.checked;applyPrefs();save()},
 introT:(_,el)=>{S.intro=el.checked;save()},
 scan:(_,el)=>{S.scan=el.checked;applyPrefs();save()},
 exp:async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast('Нөөц хуулагдлаа')}catch(e){$('#imp').style.display='block';$('#impT').value=JSON.stringify(S);$('#impT').select();toast('Доорх текстийг гараар хуулна уу')}},
 impShow:()=>{$('#imp').style.display='block';$('#impT').value=''},
 sbSave:async()=>{const u=($('#sbU').value||'').trim(),k=($('#sbK').value||'').trim();if(!/^https:\/\/.+/.test(u)||k.length<20){toast('URL эсвэл key буруу байна');return}lsS('az_sb',JSON.stringify({url:u,key:k}));toast('Холбож байна…');await sbInit();if(sb)toast('Холбогдлоо. Одоо нэвтэрнэ үү');route()},
 sbReset:()=>{lsS('az_sb',null);sb=null;sbUser=null;route()},
 sbIn:async()=>{const e=$('#sbE').value.trim(),p=$('#sbP').value;if(!e||!p){toast('Имэйл, нууц үгээ бичнэ үү');return}const {data,error}=await sb.auth.signInWithPassword({email:e,password:p});if(error){toast(/confirm/i.test(error.message)?'Имэйлээ баталгаажуулаагүй байна':'Имэйл эсвэл нууц үг буруу');return}sbUser=data.user;await sbPull(true);toast('Нэвтэрлээ');route()},
 sbUp:async()=>{const e=$('#sbE').value.trim(),p=$('#sbP').value;if(!e||p.length<6){toast('Нууц үг 6-аас дээш тэмдэгт байна');return}const {data,error}=await sb.auth.signUp({email:e,password:p});if(error){toast(error.message);return}if(!data.session){toast('Имэйл рүү ирсэн линкээр баталгаажуулаад Нэвтрэх дарна уу');return}sbUser=data.user;await sbPull(true);toast('Бүртгэл үүслээ');route()},
 sbOut:async()=>{if(sbIsDirty())await sbPush();
  if(sbIsDirty()&&!confirm('Үүлэнд илгээгдээгүй өөрчлөлт байна. Гарвал энэ төхөөрөмж дээр үлдэж, дараа дахин нэвтрэхэд илгээгдэнэ. Гарах уу?'))return;
  try{await sb.auth.signOut({scope:'local'})}catch(e){}sbUser=null;if(!HOSTED){location.reload();return}sbStatus();route()},
 sbNow:async()=>{await sbPull(true);toast(sbErr||'Синк хийгдлээ')},

 imp:()=>{try{const o=JSON.parse($('#impT').value);if(!o||!Array.isArray(o.tasks))throw 0;if(!bakOr())return;S=merge(o);applyPrefs();save();route();toast('Амжилттай сэргээлээ')}catch(e){toast('Нөөцийн формат буруу байна')}},
 reset:(_,b)=>confirmDel(b,()=>{if(!bakOr())return;S=starter();applyPrefs();save();route();toast('Шинээр эхэллээ')}),
 pomoGo:()=>pomoToggle(),pomoReset:()=>{pomoStop();pomo.left=pomo.len;paintPomo()},
 pomoLen:id=>{pomoStop();pomo.len=pomo.left=+id*60;pomo.mode=+id<10?'АМРАЛТ':'ТӨВЛӨРӨЛ';route()}
};
