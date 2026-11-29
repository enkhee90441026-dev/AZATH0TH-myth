/* AZATH0TH · Миний Ертөнц — Хэвшил
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.habits=()=>{
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
 return head('habits','Өдөр тутмын ёслол','Хэвшил','Өдөр бүр бага ч гэсэн тогтмол хий. Цуваагаа бүү тасал.',`<button class="btn red" data-a="newHabit">+ Хэвшил</button>`)+
 `<div class="pn studs" style="overflow-x:auto"><table class="hb"><tr><th style="text-align:left">Хэвшил</th>${days.map(d=>`<th class="${dkey(d)===TODAY()?'today':''}">${WDS[d.getDay()]}<br>${d.getDate()}</th>`).join('')}<th>Цуваа</th><th></th></tr>
 ${S.habits.map(h=>`<tr><td>${esc(h.t)}</td>${days.map(d=>{const k=dkey(d);return `<td><button class="dot ${h.days[k]?'on':''}" data-a="hab" data-id="${h.id}|${k}">${h.days[k]?'✠':''}</button></td>`}).join('')}<td class="streak">${streak(h)} өдөр</td><td><button class="ib" data-a="delHabit" data-id="${h.id}" title="Устгах">✕</button></td></tr>`).join('')}</table>
 ${S.habits.length?'':'<div class="empty">Хэвшил нэмээрэй</div>'}</div>`;
};
