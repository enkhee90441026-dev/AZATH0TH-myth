/* AZATH0TH · Миний Ертөнц — Сүмийн SVG, AZATH0TH лого ба сигил
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* сүмийн зураг */
const CATH=`<svg class="cath" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><radialGradient id="mo" cx="40%" cy="35%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--acc2)"/></radialGradient>
 <linearGradient id="st" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#e9e9ee"/><stop offset=".3" stop-color="#6e6f77"/><stop offset=".55" stop-color="#d0d1d8"/><stop offset="1" stop-color="#3b3c42"/></linearGradient></defs>
 <circle cx="205" cy="128" r="70" fill="url(#mo)" opacity=".9"/><circle cx="205" cy="128" r="96" fill="none" stroke="var(--acc)" stroke-opacity=".35" stroke-dasharray="2 6"/><circle cx="205" cy="128" r="118" fill="none" stroke="#fff" stroke-opacity=".06"/>
 <g fill="#050304" stroke="url(#st)" stroke-width="1.4">
  <path d="M110 360 V190 Q110 120 160 80 Q210 120 210 190 V360Z"/>
  <path d="M210 360 V170 Q210 95 270 50 Q330 95 330 170 V360Z"/>
  <path d="M60 360 V240 Q60 200 85 178 Q110 200 110 240 V360Z"/>
 </g>
 <g fill="none" stroke="var(--acc)" stroke-width="1.1" opacity=".85">
  <path d="M130 360 V200 Q130 150 160 122 Q190 150 190 200 V360"/><path d="M160 122 V360 M130 250 H190 M130 300 H190"/>
  <circle cx="270" cy="150" r="34"/><circle cx="270" cy="150" r="10"/><circle cx="270" cy="150" r="22" stroke-dasharray="3 4"/>
  <path d="M270 116 V184 M236 150 H304 M246 126 L294 174 M294 126 L246 174"/>
  <path d="M235 360 V230 Q235 205 270 190 Q305 205 305 230 V360"/><path d="M75 360 V250 Q75 225 85 212 Q95 225 95 250 V360"/>
 </g>
 <path d="M160 80 V40 M150 52 H170 M270 50 V8 M259 22 H281 M85 178 V150 M77 160 H93" stroke="url(#st)" stroke-width="3"/>
 <path d="M0 330 Q90 310 180 330 T360 326" fill="none" stroke="#888" stroke-width="1.1"/><path d="M0 334 Q90 350 180 330 T360 332" fill="none" stroke="#555" stroke-width="1.1"/>
 ${[30,90,150,210,270,330].map(x=>`<path d="M${x-5} 322 L${x+5} 340 M${x+5} 322 L${x-5} 340" stroke="#aaa" stroke-width="1.3"/>`).join('')}
</svg>`;


/* ===== AZATH0TH лого ба сигил ===== */
let _lg=0;
function LOGO(cls='logo'){return `<img class="${cls}" src="${IMG}azathoth.webp" alt="AZATH0TH" draggable="false">`}
function SIGIL(cls=''){return `<div class="sigwrap ${cls}"><img src="${IMG}sigil.webp" alt="" draggable="false"></div>`}
