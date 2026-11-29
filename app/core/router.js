/* AZATH0TH · Миний Ертөнц — Чиглүүлэгч: хэсэг солих, цэс, click/change дамжуулалт
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ================= ЧИГЛҮҮЛЭГЧ ================= */
function cur(){const h=location.hash.slice(1);return NAV.some(n=>n[0]===h)?h:'home'}
function go(p){if(location.hash.slice(1)!==p)location.hash=p;else route()}
window.addEventListener('hashchange',()=>route(true));
function renderNav(){const c=cur();$('#nav').innerHTML=NAV.map(([k,g,l],i)=>`<button class="${k===c?'on':''}" data-go="${k}" title="${l}"><span class="g">${g}</span><span>${l}</span><span class="kbd">${i<10?(i+1)%10:''}</span></button>`).join('')}
function route(nav){
 try{cancelAnimationFrame(gAnim)}catch(e){}
 const c=cur();renderNav();
 $('#crumb').textContent=NAV.find(n=>n[0]===c)[2].toUpperCase();
 const v=$('#view');
 if(nav){v.style.animation='none';v.offsetHeight;v.style.animation=''}
 v.innerHTML=V[c]();
 if(c==='tasks')wireDnD();
 if(c==='home')paintPomo();
 if(c==='notes')pgAfter();
 document.body.classList.remove('wsmode');

 if(nav)window.scrollTo({top:0});
}
document.addEventListener('click',e=>{
 const g=e.target.closest('[data-go]');if(g){go(g.dataset.go);return}
 const a=e.target.closest('[data-a]');if(a){const fn=A[a.dataset.a];if(fn)fn(a.dataset.id,a,e)}
});
document.addEventListener('change',e=>{if(e.target.id==='wImg'){const max=(IMG_LIM&&IMG_LIM.maxCount)||5,fs=[...e.target.files];ui.imgs.forEach(x=>URL.revokeObjectURL(x.url));ui.imgs=fs.slice(0,max).filter(f=>/^image\//.test(f.type)||/\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)).map(f=>({f,url:URL.createObjectURL(f)}));if(fs.length>max)toast('Нэг удаад '+max+' хүртэл зураг');ui.scan=[];ui.scanErr='';route();return}const a=e.target.closest('[data-ch]');if(a&&A[a.dataset.ch])A[a.dataset.ch](a.dataset.id,a,e)});

/* ================= ХЭСГҮҮД ================= */
const V={};
const head=(key,k,t,p,r='')=>{const i=NAV.findIndex(n=>n[0]===key);return `<div class="sh"><div><div class="k"><b>${ROMAN[i]} / ${ROMAN[NAV.length-1]}</b>${k}</div><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div><div class="r">${r}</div></div>`};
