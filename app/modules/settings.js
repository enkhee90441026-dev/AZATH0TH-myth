/* AZATH0TH · Миний Ертөнц — Тохиргоо
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
V.system=()=>head('system','Өөрийнхөөрөө тохируул','Тохиргоо','Өнгө, эффект, ишлэл, өгөгдлөө эндээс удирдана.')+
 `<div class="grid g2"><div class="pn studs"><h3><span class="g">✠</span>Дүр төрх</h3>
  <div class="fld"><label class="lbl">Таны нэр</label><input class="in" data-ch="name" value="${esc(S.name)}"></div>
  <div class="lbl" style="margin:16px 0 8px">Өнгөний хэв маяг</div>
  <div class="theme-sw">${[['blood','#e0122f','Цусан улаан'],['bruise','#9b3dff','Нил ягаан'],['venom','#a6ff1f','Хорт ногоон'],['chrome','#cfd2da','Мөнгөлөг']].map(([k,c,l])=>`<button class="${S.theme===k?'on':''}" data-a="theme" data-id="${k}"><i style="background:linear-gradient(135deg,${c},#000)"></i>${l}</button>`).join('')}</div>
  <div class="sw" style="margin-top:14px"><div>Глитч эффект<small>Гарчиг үе үе чичирхийлнэ</small></div><input type="checkbox" class="tog" data-ch="glitch" ${S.glitch?'checked':''}></div>
  <div class="sw"><div>Цусны дусал<small>Дээд ирмэгээс цус удаанаар дусна</small></div><input type="checkbox" class="tog" data-ch="drips" ${S.drips!==false?'checked':''}></div>
  <div class="sw"><div>Интерактив эффект<small>Хулганы гэрэл, картын хазайлт, цусны цацрал</small></div><input type="checkbox" class="tog" data-ch="fxT" ${S.fx!==false?'checked':''}></div>
  <div class="sw"><div>Нээлтийн дэлгэц<small>Хуудас нээхэд AZATH0TH лого гарна</small></div><input type="checkbox" class="tog" data-ch="introT" ${S.intro!==false?'checked':''}></div>
  <div class="sw"><div>Хуучин дэлгэцийн зураас<small>CRT дэлгэц шиг хэвтээ шугам</small></div><input type="checkbox" class="tog" data-ch="scan" ${S.scan?'checked':''}></div>
 </div>
 <div class="pn studs"><h3><span class="g">“</span>Миний ишлэлүүд</h3>
  <p class="muted" style="font-size:12.5px;margin-top:0">Өөрт урам өгдөг үгсээ нэм. Нүүр хуудсанд бусад ишлэлтэй ээлжилж гарна.</p>
  <div class="row" style="margin-bottom:10px"><input class="in" id="myQ" placeholder="Өөрийн ишлэлээ бич (Enter)"></div>
  <div class="qlist">${S.myQuotes.map(q=>`<div class="li"><div class="t">${esc(q.t)}</div><button class="ib" data-a="delQ" data-id="${q.id}">✕</button></div>`).join('')||'<div class="empty" style="padding:14px">Одоогоор хоосон байна</div>'}</div>
 </div>
 ${sbPanel()}
 <div class="pn studs"><h3><span class="g">⛁</span>Өгөгдөл</h3>
  <p class="muted" style="font-size:12.5px;margin-top:0">${ref?'Бүх мэдээлэл таны claude.ai бүртгэлд хувийн байдлаар хадгалагдаж, төхөөрөмж хооронд автоматаар синк хийгдэнэ. Өөр хэн ч харах боломжгүй.':gistOn()?'Мэдээлэл энэ хөтөчид болон таны GitHub-ийн хувийн Gist-д хадгалагдаж, төхөөрөмж хооронд синк хийгдэнэ.':'Одоогоор зөвхөн энэ хөтөч дээр хадгалагдаж байна. Төхөөрөмж хооронд синк хийхийг хүсвэл доорх «Синк ба AI» хэсгийг тохируулаарай.'}</p>
  <div class="sw"><div>Хадгалсан хэмжээ<small>Үгс өдрөөр, тэмдэглэл сараар тусдаа хадгалагддаг тул хязгаар бараг байхгүй</small></div><span class="tag hot">${Math.max(1,Math.round((cloudBytes||JSON.stringify(S).length)/1024))} KB</span></div>
  <div class="sw"><div>Тэмдэглэл · Мэдлэг · Зохиол</div><span class="tag">${S.journal.length} · ${S.notes.length} · ${S.docs.length}</span></div>
  <div class="sw"><div>Өдөрт бичих үгийн зорилт<small>Зохиолын хэсгийн өдрийн зорилт</small></div><input class="in" type="number" min="50" max="20000" step="50" data-ch="wGoalW" value="${+S.wGoalW||500}" style="width:90px"></div>
  <div class="row" style="flex-wrap:wrap;margin:12px 0"><button class="btn" data-a="exp">Нөөц хуулах</button><button class="btn" data-a="impShow">Нөөцөөс сэргээх</button></div>
  <div id="imp" style="display:none"><textarea class="ta" id="impT" placeholder="Хуулж авсан нөөцөө (JSON) энд буулгана уу"></textarea><button class="btn red" data-a="imp" style="margin-top:8px">Сэргээх</button></div>
  <div class="orn">†</div>
  <div class="lbl" style="margin-bottom:8px">Аюултай бүс</div>
  <button class="btn" data-a="reset">Бүгдийг анхны байдалд оруулах</button>
 </div>
 ${pubPanel()}
 ${syncPanel()}
 <div class="pn studs"><h3><span class="g">⌘</span>Товчлол</h3>
  ${[['Ctrl / ⌘ + K','Командын цонх'],['1 – 9','Хэсэг солих'],['N','Шинэ даалгавар'],['J','Шинэ тэмдэглэл'],['Esc','Цонх хаах']].map(([k,v])=>`<div class="sw"><span>${v}</span><span class="tag hot">${k}</span></div>`).join('')}
  <p class="muted" style="font-size:11.5px">Товчлол зөвхөн компьютер дээр ажиллана.</p>
 </div></div>`;
