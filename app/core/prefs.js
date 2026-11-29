/* AZATH0TH · Миний Ертөнц — Тохиргоо хэрэгжүүлэх, цаг
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* тохиргоо, цаг */
function applyPrefs(){document.body.classList.toggle('drips',S.drips!==false);document.body.classList.toggle('fx',S.fx!==false);if(S.fx===false)document.querySelectorAll('.tilt').forEach(x=>x.style.transform='');document.body.dataset.theme=S.theme;document.body.classList.toggle('glitchfx',!!S.glitch);document.body.classList.toggle('scan',!!S.scan)}
function tick(){const d=new Date();$('#clock').innerHTML=`${mnDate(d)} · <b>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</b>`}
tick();setInterval(tick,15000);
