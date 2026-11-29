/* AZATH0TH · Миний Ертөнц — Эхлүүлэх
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
initFX();
/* Нэвтэрсний дараа л өгөгдлийг уншиж, хэсгүүдийг зурна */
gateInit().then(()=>{initStore();showIntro();initAI()});
