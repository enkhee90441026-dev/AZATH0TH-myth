/* AZATH0TH — Портфолиогийн амьд хэсэг.
   Workspace-аас «Портфолиод харуулах» гэж сонгосон зүйлс (public_items) болон тоонуудыг (public_stats)
   Supabase-ээс anon эрхээр уншиж харуулна. Тохиргоо хоосон эсвэл сүлжээгүй бол хуудас өмнөх шигээ хэвээр. */
(function(){
 const C=window.AZ_CONFIG||{};if(!C.supabaseUrl||!C.supabaseAnonKey)return;
 const base=C.supabaseUrl.replace(/\/+$/,'')+'/rest/v1/',H=/^sb_/.test(C.supabaseAnonKey)?{apikey:C.supabaseAnonKey}:{apikey:C.supabaseAnonKey,Authorization:'Bearer '+C.supabaseAnonKey};
 const get=q=>fetch(base+q,{headers:H}).then(r=>r.ok?r.json():[]).catch(()=>[]);
 const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 /* CSS url('…') дотор ч орох тул хашилт, хаалт, зай, мөр таслалтгүй болгоно */
 const safeImg=u=>{u=String(u||'');if(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]+$/i.test(u))return u;
  if(!/^https:\/\//i.test(u))return '';try{return new URL(u).href.replace(/['"()\\\s]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0'))}catch(e){return ''}};
 /* Энгийн, аюулгүй Markdown: эхлээд бүгдийг escape хийгээд дараа нь цөөн тэмдэглэгээг хөрвүүлнэ */
 function mdLite(src){
  const inl=s=>E(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*(.+?)\*/g,'<i>$1</i>').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,a,b)=>E(b||a));
  return String(src||'').split(/\n{2,}/).map(b=>{b=b.trim();if(!b)return'';
   const h=b.match(/^(#{1,3})\s+(.*)$/);if(h)return `<h4>${inl(h[2])}</h4>`;
   if(/^[-*]\s/.test(b))return '<ul>'+b.split('\n').map(l=>`<li>${inl(l.replace(/^[-*]\s+/,''))}</li>`).join('')+'</ul>';
   if(/^>\s?/.test(b))return `<blockquote>${inl(b.replace(/^>\s?/gm,''))}</blockquote>`;
   return `<p>${inl(b).replace(/\n/g,'<br>')}</p>`}).join('');
 }
 const strip=s=>String(s||'').replace(/[#>*_`\[\]]/g,'').replace(/\s+/g,' ').trim();
 const KL={writing:'Зохиол',page:'Хуудас',dream:'Мөрөөдөл',moment:'Дурсамж'};
 let ITEMS=[];
 function openItem(id){
  const it=ITEMS.find(x=>x.id===id);if(!it||typeof ov==='undefined')return;const cv=safeImg(it.cover);
  md.innerHTML=`<button class="x" id="x" aria-label="Хаах">✕</button>${cv?`<div class="shot"><img src="${E(cv)}" alt="" style="width:100%;height:100%;object-fit:cover"></div>`:''}
   <div class="mb"><span class="tag hot">${KL[it.kind]||''}</span><h3>${E(it.title)}</h3><div class="live-md">${mdLite(it.body)||'<p class="muted">—</p>'}</div></div>`;
  openOv(it.title);
 }
 document.addEventListener('click',e=>{const c=e.target.closest('[data-live]');if(c)openItem(c.dataset.live)});
 document.addEventListener('keydown',e=>{if(e.key==='Enter'){const c=e.target.closest&&e.target.closest('[data-live]');if(c)openItem(c.dataset.live)}});
 function card(it){const cv=safeImg(it.cover),ex=strip(it.body).slice(0,160);
  return `<div class="pn live-card" data-live="${E(it.id)}" tabindex="0" role="button">${cv?`<div class="live-cv" style="background-image:url('${E(cv)}')"></div>`:''}
   <span class="tag hot">${KL[it.kind]||''}</span><h4>${E(it.title)||'—'}</h4>${ex?`<p>${E(ex)}${strip(it.body).length>160?'…':''}</p>`:''}</div>`}
 function section(host,title,list){if(!host||!list.length)return;const d=document.createElement('div');d.className='live-sec';
  d.innerHTML=`<div class="orn">✦</div><h3 class="live-h"><span class="g">◈</span> ${title}</h3><div class="grid g3">${list.map(card).join('')}</div>`;host.appendChild(d)}
 Promise.all([
  get('public_items?select=id,kind,title,body,cover,sort,created_at&order=sort.asc,created_at.desc'),
  get('public_stats?select=key,label,value,sort&order=sort.asc')
 ]).then(([items,stats])=>{
  ITEMS=Array.isArray(items)?items:[];
  if(Array.isArray(stats)&&stats.length){const home=document.querySelector('#v-home .grid.g4');if(home){const g=document.createElement('div');g.className='grid g4 live-stats';g.style.marginTop='14px';
   g.innerHTML=stats.map(s=>`<div class="pn studs stat"><span class="lbl">${E(s.label)}</span><b>${E((+s.value||0).toLocaleString())}</b><small>Workspace-аас шууд</small></div>`).join('');home.after(g)}}
  const life=ITEMS.filter(x=>x.kind==='life');const pth=document.querySelector('#v-about .path');
  if(life.length&&pth){const R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
   pth.innerHTML=life.map((x,i)=>{let m={};try{m=JSON.parse(x.body||'{}')}catch(e){}const cls=m.s==='past'?'done':m.s==='now'?'now':'';const when=m.s==='now'?'Одоо':m.s==='goal'?(m.w||'Зорилго'):(m.w||'');
    return `<div class="stop ${cls}">${safeImg(x.cover)?`<div class="stop-ph" style="background-image:url('${E(safeImg(x.cover))}')"></div>`:''}<div class="n"><span>${R[i]||i+1}</span></div><b>${E(x.title)}</b><small>${E(m.d||m.p||'')}</small>${when?`<div class="when">${E(when)}</div>`:''}</div>`}).join('')}
  section(document.getElementById('v-writing'),'Workspace-аас',ITEMS.filter(x=>x.kind==='writing'||x.kind==='page'));
  section(document.getElementById('v-media'),'Дурсамж',ITEMS.filter(x=>x.kind==='moment'));
  section(document.getElementById('v-media'),'Мөрөөдлийн самбар',ITEMS.filter(x=>x.kind==='dream'));
 });
})();
