/* AZATH0TH · Миний Ертөнц — Эффектүүд: цусны дусал, цацрал, интро
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* ===== Эффектүүд ===== */
function buildDrips(){
 document.querySelectorAll('.drip').forEach(d=>d.remove());
 const mob=innerWidth<860,n=mob?5:9,left=mob?0:240,W=innerWidth-left;
 for(let i=0;i<n;i++){const d=document.createElement('div');d.className='drip';
  const w=4+Math.random()*6,h=14+Math.random()*48,dur=10+Math.random()*12;
  d.style.cssText=`left:${left+W*(i+.2+Math.random()*.6)/n}px;--w:${w.toFixed(1)}px;--h:${h.toFixed(0)}px;--d:${dur.toFixed(1)}s;--dl:-${(Math.random()*dur).toFixed(1)}s`;
  d.innerHTML='<div class="st"></div><div class="dr"></div>';document.body.appendChild(d)}
}
function splat(x,y){if(!S.fx)return;for(let i=0;i<9;i++){const s=document.createElement('i');s.className='splat';const a=Math.random()*Math.PI*2,r=18+Math.random()*34,z=3+Math.random()*6;
 s.style.cssText=`left:${x-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px;--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r+14}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),750)}}
function initFX(){
 $('#mlogo').innerHTML=SIGIL();
 $('#bsig').innerHTML=SIGIL();
 buildDrips();let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(buildDrips,300)});
 if(matchMedia('(pointer:fine)').matches){
  const g=$('.cglow'),c=$('.cdot');let mx=0,my=0,gx=0,gy=0;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;c.style.transform=`translate(${mx}px,${my}px) rotate(45deg)`;c.classList.add('on');g.classList.add('on');if(S.fx!==false){const bi=$('.bgimg');bi&&(bi.style.transform=`translate(${(mx/innerWidth-.5)*-14}px,${(my/innerHeight-.5)*-10}px) scale(1.03)`)}
   c.classList.toggle('hov',!!e.target.closest('button,a,input,select,textarea,[data-a],[data-go]'));
   const h=e.target.closest('.hero');if(h&&S.fx){const r=h.getBoundingClientRect();h.style.setProperty('--mx',(e.clientX-r.left)+'px');h.style.setProperty('--my',(e.clientY-r.top)+'px');const cath=h.querySelector('.hsig');if(cath)cath.style.transform=`translate(${(e.clientX-r.left-r.width/2)/-40}px,${(e.clientY-r.top-r.height/2)/-50}px)`}
   const t=e.target.closest('.tilt');document.querySelectorAll('.tilt.tilting').forEach(x=>{if(x!==t){x.classList.remove('tilting');x.style.transform=''}});
   if(t&&S.fx){const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;t.classList.add('tilting');t.style.transform=`perspective(800px) rotateX(${(-py*6).toFixed(2)}deg) rotateY(${(px*8).toFixed(2)}deg) translateY(-2px)`}
  },{passive:true});
  document.addEventListener('pointerleave',()=>{c.classList.remove('on');g.classList.remove('on')});
  (function loop(){gx+=(mx-gx)*.08;gy+=(my-gy)*.08;g.style.transform=`translate(${gx}px,${gy}px)`;requestAnimationFrame(loop)})();
 }
 document.addEventListener('pointerdown',e=>{const t=e.target.closest('.btn.red,.dot,.chk,.opt,.wtabs button');if(t)splat(e.clientX,e.clientY)},{passive:true});
}
function showIntro(){
 let seen=false;try{seen=sessionStorage.getItem('az-intro')==='1';sessionStorage.setItem('az-intro','1')}catch(e){}
 if(seen||!S.intro)return;
 const el=$('#intro');el.innerHTML=`<div class="intro-in"><div class="ilogo">${LOGO()}</div><p>Өөрийн ертөнцөд тавтай морил.</p><small>Дарж нэвтрэх ✠</small></div>`;
 el.classList.add('show');const close=()=>{el.classList.add('out');setTimeout(()=>{el.classList.remove('show','out');el.innerHTML=''},850)};
 el.onclick=close;setTimeout(close,3200);
}
