/* AZATH0TH · Миний Ертөнц — Холбоос
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.links=()=>{
 const cats=[...new Set(S.links.map(l=>l.cat||'Бусад'))];
 return head('links','Цуглуулга','Холбоос','Хэрэгтэй сайт, апп, хөгжим, урам зориг өгөх бүхнээ нэг дор хадгал.',`<button class="btn red" data-a="newLink">+ Холбоос</button>`)+
 `<div class="grid g3">${cats.map(c=>`<div class="pn"><h3><span class="g">↗</span>${esc(c)}</h3>${S.links.filter(l=>(l.cat||'Бусад')===c).map(l=>`<div class="row" style="gap:6px;align-items:stretch"><a class="lk" style="flex:1" href="${esc(/^https?:\/\//.test(l.url)?l.url:'https://'+l.url)}" target="_blank" rel="noopener"><span class="ic">${esc((l.t[0]||'?').toUpperCase())}</span><span class="t"><b>${esc(l.t)}</b><small>${esc(l.url)}</small></span></a><button class="ib" style="height:auto;margin-bottom:8px" data-a="delLink" data-id="${l.id}" title="Устгах">✕</button></div>`).join('')}</div>`).join('')||'<div class="empty">Холбоос нэмээгүй байна</div>'}</div>`;
};
