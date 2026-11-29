/* AZATH0TH · Миний Ертөнц — Мөрөөдлийн самбар ба Мөнгө/Бие бялдар/Мөрөөдлийн үйлдлүүд
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ---------- МӨРӨӨДЛИЙН САМБАР ---------- */
async function dreamImg(f){
 const url=URL.createObjectURL(f);const img=new Image();img.src=url;await img.decode();
 const M=820,sc=Math.min(1,M/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');
 c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
 let q=.8,d=c.toDataURL('image/jpeg',q);while(d.length>200000&&q>.4){q-=.1;d=c.toDataURL('image/jpeg',q)}return d;
}
V.dream=()=>{ensX();const D=S.dream,f=ui.dF||'all',L=D.filter(x=>f==='all'||x.type===f);
 return head('dream','Харанхуйд асах гэрэл','Мөрөөдөл','Хүсдэг амьдрал, хүрэх газар, болох хүнээ нэг ханан дээр өлгө. Өдөр бүр харж бай.',`<label class="btn" style="cursor:pointer">+ Зураг<input type="file" id="dImg" accept="image/*" multiple hidden></label><button class="btn" data-a="dQuote">+ Ишлэл</button><button class="btn red" data-a="dGoal">+ Мөрөөдөл</button>`)+
 `<div class="chips" style="margin-bottom:14px">${[['all','Бүгд'],['img','Зураг'],['goal','Мөрөөдөл'],['quote','Ишлэл']].map(([k,l])=>`<button class="chip ${f===k?'on':''}" data-a="dF" data-id="${k}">${l} · ${k==='all'?D.length:D.filter(x=>x.type===k).length}</button>`).join('')}</div>
 ${L.length?`<div class="mz-board">${L.map(x=>{
  const tools=`<div class="mz-dt"><button class="ib" data-a="dMove" data-id="${x.id}|-1" title="Урагш">‹</button><button class="ib" data-a="dMove" data-id="${x.id}|1" title="Хойш">›</button><button class="ib" data-a="dEd" data-id="${x.id}" title="Засах">✎</button><button class="ib ${x.pub?'danger':''}" data-a="pubT" data-id="dream:${x.id}" title="${x.pub?'Портфолиод харагдаж байна':'Портфолиод харуулах'}">◈</button></div>`;
  if(x.type==='img')return `<figure class="mz-dc mz-di">${tools}<img src="${x.src}" alt="" loading="lazy" data-a="dView" data-id="${x.id}">${x.t?`<figcaption>${esc(x.t)}</figcaption>`:''}</figure>`;
  if(x.type==='quote')return `<figure class="mz-dc mz-dq">${tools}<div class="q">“${esc(x.t)}”</div>${x.s?`<small>— ${esc(x.s)}</small>`:''}</figure>`;
  return `<figure class="mz-dc mz-dg ${x.done?'won':''}">${tools}<span class="mz-dyr">${esc(x.by||'∞')}</span><b>${esc(x.t)}</b>${x.why?`<p>${esc(x.why)}</p>`:''}<button class="chip ${x.done?'on':''}" data-a="dDone" data-id="${x.id}">${x.done?'✠ Биелсэн':'Биелүүлэх'}</button></figure>`;
 }).join('')}</div>`:`<div class="empty" style="padding:48px 20px">Самбар хоосон байна.<br>Хүсдэг өрөө, хот, сургууль, бие бялдар… юу ч байсан зургаа нэм.</div>`}`;
};

Object.assign(A,{
 mOff:id=>{ui.mOff=Math.min(0,(ui.mOff||0)+ +id);route()},
 mType:id=>{ui.mType=id;ui.mCat='';route()},
 mCat:id=>{ui.mCat=id;const a=$('#mAmt').value,n=$('#mNote').value,d=$('#mDate').value;route();$('#mAmt').value=a;$('#mNote').value=n;$('#mDate').value=d},
 mQuick:id=>{const e=$('#mAmt');e.value=(numIn(e.value)+ +id).toLocaleString('ko-KR')},
 mAdd:()=>{ensX();const amt=numIn($('#mAmt').value);if(amt<=0){toast('Дүнгээ оруулна уу');$('#mAmt').focus();return}
  const ty=ui.mType||'out',C=ty==='in'?INC:OUTC,cat=ui.mCat&&C.some(c=>c[0]===ui.mCat)?ui.mCat:C[0][0];
  S.money.tx.push({id:uid(),d:$('#mDate').value||TODAY(),type:ty,amt,cat,note:$('#mNote').value.trim()});save();route();toast((ty==='in'?'+':'−')+WON(amt)+' бүртгэгдлээ')},
 mDel:(id,b)=>confirmDel(b,()=>{S.money.tx=S.money.tx.filter(t=>t.id!==id);save();route()}),
 mBud:()=>openForm('Сарын төсөв',[{k:'b',label:'Сард зарцуулах дээд хэмжээ (₩)',type:'number',ph:'800000',opt:true}],{b:S.money.budget||''},o=>{S.money.budget=numIn(o.b)}),
 mGoalNew:()=>openForm('Хуримтлалын зорилго',[{k:'t',label:'Юунд хуримтлуулах вэ',ph:'Ширээ авах'},{k:'target',label:'Зорилтот дүн (₩)',type:'number',ph:'300000'},{k:'saved',label:'Одоо байгаа (₩)',type:'number',opt:true},{k:'ic',label:'Дүрс (emoji)',ph:'🪑'},{k:'by',label:'Хэзээ хүртэл',ph:'2027 оны 3-р сар'}],{},o=>{ensX();S.money.goals.push({id:uid(),t:o.t,target:numIn(o.target),saved:numIn(o.saved),ic:o.ic||'✦',by:o.by})}),
 mGoalEd:id=>{const g=S.money.goals.find(x=>x.id===id);if(!g)return;openForm('Зорилго засах',[{k:'t',label:'Нэр'},{k:'target',label:'Зорилтот дүн (₩)',type:'number'},{k:'saved',label:'Хуримтлуулсан (₩)',type:'number'},{k:'ic',label:'Дүрс'},{k:'by',label:'Хэзээ хүртэл'}],g,o=>{Object.assign(g,{t:o.t,target:numIn(o.target),saved:numIn(o.saved),ic:o.ic||'✦',by:o.by})},()=>{S.money.goals=S.money.goals.filter(x=>x.id!==id)})},
 mGoalAdd:id=>{const [gid,sg]=id.split('|'),g=S.money.goals.find(x=>x.id===gid);if(!g)return;openForm(sg>0?g.t+' · нэмэх':g.t+' · хасах',[{k:'a',label:'Дүн (₩)',type:'number',ph:'10000'}],{},o=>{const was=g.saved;g.saved=Math.max(0,g.saved+(sg>0?1:-1)*numIn(o.a));if(was<g.target&&g.saved>=g.target)setTimeout(()=>toast('✠ '+g.t+' — зорилго биеллээ!'),300)})},
 fWk:id=>{S.fit.wk=+id;save();route()},
 fMet:id=>{ui.fMet=id;route()},
 fAll:()=>{ui.fAll=1;route()},
 fLog:(id,b,e)=>{const d=typeof id==='string'&&/^\d{4}-/.test(id)?id:TODAY();fForm({d,kind:ui.fLastK||'str'})},
 fLogEd:id=>{const l=S.fit.logs.find(x=>x.id===id);if(l)fForm(l)},
 fBody:()=>bForm({d:TODAY()}),
 fBodyEd:id=>{const b=S.fit.body.find(x=>x.id===id);if(b)bForm(b)},
 dF:id=>{ui.dF=id;route()},
 dQuote:()=>openForm('Ишлэл',[{k:'t',label:'Ишлэл',type:'textarea',ph:'Чи хэн болохоо өөрөө сонгоно.'},{k:'s',label:'Хэний үг',opt:true}],{},o=>{ensX();S.dream.push({id:uid(),type:'quote',t:o.t,s:o.s})}),
 dGoal:()=>openForm('Мөрөөдөл',[{k:'t',label:'Мөрөөдөл',ph:'Японд магистр сурах'},{k:'by',label:'Хэзээ',ph:'2030',opt:true},{k:'why',label:'Яагаад чамд чухал вэ',type:'textarea',opt:true}],{},o=>{ensX();S.dream.push({id:uid(),type:'goal',t:o.t,by:o.by,why:o.why})}),
 dEd:id=>{const x=S.dream.find(y=>y.id===id);if(!x)return;const del=()=>{S.dream=S.dream.filter(y=>y.id!==id)};
  if(x.type==='img')openForm('Зураг',[{k:'t',label:'Тайлбар',opt:true}],x,o=>{x.t=o.t},del);
  else if(x.type==='quote')openForm('Ишлэл',[{k:'t',label:'Ишлэл',type:'textarea'},{k:'s',label:'Хэний үг',opt:true}],x,o=>{x.t=o.t;x.s=o.s},del);
  else openForm('Мөрөөдөл',[{k:'t',label:'Мөрөөдөл'},{k:'by',label:'Хэзээ',opt:true},{k:'why',label:'Яагаад чухал вэ',type:'textarea',opt:true}],x,o=>{Object.assign(x,o)},del)},
 dMove:id=>{const [i,dir]=id.split('|'),D=S.dream,k=D.findIndex(x=>x.id===i),j=k+ +dir;if(k<0||j<0||j>=D.length)return;[D[k],D[j]]=[D[j],D[k]];save();route()},
 dDone:id=>{const x=S.dream.find(y=>y.id===id);if(!x)return;x.done=!x.done;save();route();if(x.done)toast('✠ Мөрөөдөл биеллээ!')},
 dView:id=>{const x=S.dream.find(y=>y.id===id);if(!x)return;$('#md').innerHTML=`<img src="${x.src}" style="width:100%;display:block">${x.t?`<p style="font:italic 18px var(--serif);margin:12px 0 0">${esc(x.t)}</p>`:''}<div class="acts"><span class="sp"></span><button class="btn" onclick="closeModal()">Хаах</button></div>`;$('#ov').classList.add('show')},
});

document.addEventListener('change',async e=>{if(e.target.id!=='dImg')return;const fs=[...e.target.files].filter(f=>/^image\//.test(f.type));if(!fs.length)return;toast('Зураг боловсруулж байна…');
 ensX();for(const f of fs.slice(0,8)){try{S.dream.push({id:uid(),type:'img',src:await dreamImg(f),t:''})}catch(err){toast('Энэ зургийг уншиж чадсангүй')}}save();route();toast(fs.length+' зураг нэмэгдлээ')});
