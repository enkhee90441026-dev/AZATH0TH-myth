/* AZATH0TH · Миний Ертөнц — Экспорт ба импорт (нээлттэй формат)
   ⇩ Бүгд JSON · Тэмдэглэл/хуудас/зохиол → Markdown хавтас (zip) · Үгийн сан CSV · Мөнгө CSV
   ⇧ Дээрх бүх форматыг буцааж уншина. Markdown файлын эхэнд (front matter) id байгаа тул давтан импортлоход
     шинэ хуулбар үүсгэхгүй, тухайн зүйлийг шинэчилнэ. Түгжээтэй мөч шифрлэгдсэн хэлбэрээрээ хадгалагдана. */

/* ---------- ZIP (гадны сангүй): бичих — store, унших — store + deflate ---------- */
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC_T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
function zipFiles(files){/* files: [{name, data: string|Uint8Array}] */
 const enc=new TextEncoder(),parts=[],cd=[];let off=0;const d=new Date(),dt=((d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1))&0xFFFF,dd=(((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate())&0xFFFF;
 for(const f of files){const nm=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
  const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);
  parts.push(new Uint8Array(h.buffer),nm,data);
  const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
  cd.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+data.length}
 const cdLen=cd.reduce((s,x)=>s+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdLen,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
async function unzipFiles(buf){const u=new Uint8Array(buf),v=new DataView(buf),dec=new TextDecoder();let e=-1;
 for(let i=u.length-22;i>=Math.max(0,u.length-65558);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw new Error('zip');
 const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out=[];
 for(let k=0;k<n;k++){const meth=v.getUint16(p+10,true),csz=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  if(name.endsWith('/'))continue;const ds=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=u.subarray(ds,ds+csz);let data;
  if(meth===0)data=raw;else if(meth===8){data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}else continue;
  out.push({name,text:dec.decode(data)})}
 return out}

/* ---------- CSV ---------- */
const csvCell=v=>{v=v==null?'':String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=(head,rows)=>'﻿'+[head.join(','),...rows.map(r=>head.map(h=>csvCell(r[h])).join(','))].join('\r\n');
function parseCSV(t){t=t.replace(/^﻿/,'');const rows=[];let row=[],cell='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
  else if(c==='"')q=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
 if(cell||row.length){row.push(cell);rows.push(row)}
 const head=(rows.shift()||[]).map(h=>h.trim());return rows.filter(r=>r.some(x=>x!=='')).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])))}

/* ---------- Markdown ---------- */
const slug=s=>String(s||'').replace(/[\\/:*?"<>|#\n\r\t]+/g,'-').replace(/\s+/g,' ').trim().slice(0,60)||'нэргүй';
function fm(o){return '---\n'+Object.entries(o).filter(([,v])=>v!==undefined&&v!==''&&!(Array.isArray(v)&&!v.length)).map(([k,v])=>k+': '+(typeof v==='object'?JSON.stringify(v):String(v).replace(/\n/g,' '))).join('\n')+'\n---\n'}
function parseMD(t){t=String(t||'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');const m=/^---\n([\s\S]*?)\n---\n?/.exec(t);const meta={};let body=t;
 if(m){body=t.slice(m[0].length);m[1].split('\n').forEach(l=>{const i=l.indexOf(':');if(i<1)return;const k=l.slice(0,i).trim(),v=l.slice(i+1).trim();try{meta[k]=/^[\[{]/.test(v)?JSON.parse(v):v}catch(e){meta[k]=v}})}
 let title='';const h=/^# (.*)\n?/.exec(body);if(h){title=h[1].trim();body=body.slice(h[0].length).replace(/^\n/,'')}return {meta,title,body}}
function mdFiles(){const F=[],used=new Set(),uniq=p=>{let q=p,i=2;while(used.has(q))q=p.replace(/\.md$/,`-${i++}.md`);used.add(q);return q};
 S.journal.forEach(j=>{if(j.locked&&!j.__open){F.push({name:uniq(`journal/${j.date}-locked-${j.id}.md`),data:fm({id:j.id,date:j.date,mood:j.mood,locked:true,lock:j.lock})+'# 🔒 Түгжээтэй мөч\n\nЭнэ мөч шифрлэгдсэн. Workspace-д импортлоод нууц үгээрээ нээнэ.\n'});return}
  F.push({name:uniq(`journal/${j.date}-${slug(j.t)}.md`),data:fm({id:j.id,date:j.date,mood:j.mood,place:j.place,geo:j.geo,weather:j.weather,music:j.music,cols:j.cols,photos:j.photos,audio:j.audio,video:j.video,pin:j.pin?true:''})+(j.t?'# '+j.t+'\n\n':'')+(j.body||'')+'\n'})});
 const pPath=n=>{const c=[];let x=n,g=0;while(x&&x.parent&&g++<8){x=S.notes.find(y=>y.id===x.parent);if(x)c.unshift(slug(x.t))}return c.join('/')};
 S.notes.filter(n=>!n.trashed).forEach(n=>{const dir=pPath(n);F.push({name:uniq(`pages/${dir?dir+'/':''}${slug(n.t)}.md`),data:fm({id:n.id,icon:n.icon,parent:n.parent,tags:n.tags,cover:n.cover,fav:n.fav?true:''})+'# '+(n.t||'')+'\n\n'+(n.body||'')+'\n'})});
 const vname=v=>{const p=S.projects.find(x=>x.id===v);return slug(p?p.t:v)};
 (S.docs||[]).forEach(d=>F.push({name:uniq(`writing/${vname(d.v)}/${slug(d.t)}.md`),data:fm({id:d.id,v:d.v,type:d.type,props:d.props,status:d.status})+'# '+(d.t||'')+'\n\n'+(d.body||'')+'\n'}));
 F.push({name:'README.md',data:`# AZATH0TH экспорт\n\nОгноо: ${new Date().toISOString()}\n\n- journal/ — мөч, тэмдэглэл (зураг, дуу, видео нь Supabase Storage-д; зам нь front matter-т)\n- pages/ — Хуудас\n- writing/ — Зохиолын workspace\n\nБүрэн өгөгдлийг JSON экспортоос сэргээнэ.\n`});
 return F}
function importMD(files){let add=0,upd=0;
 for(const f of files){if(!/\.md$/i.test(f.name)||/(^|\/)README\.md$/i.test(f.name))continue;const sec=f.name.split('/')[0],{meta,title,body}=parseMD(f.text);
  if(sec==='journal'){const ex=meta.id&&S.journal.find(j=>j.id===meta.id);
   if(meta.locked==='true'||meta.locked===true){if(!ex&&meta.lock){S.journal.push({id:meta.id||uid(),date:meta.date||TODAY(),mood:meta.mood||'calm',locked:true,lock:meta.lock,t:'🔒 Түгжээтэй мөч',body:''});add++}continue}
   const o={date:meta.date||(f.name.match(/\d{4}-\d{2}-\d{2}/)||[TODAY()])[0],mood:meta.mood||'calm',t:title,body:body.replace(/\n$/,''),place:meta.place||'',geo:meta.geo||null,weather:meta.weather||undefined,music:meta.music||'',cols:Array.isArray(meta.cols)?meta.cols:[],photos:Array.isArray(meta.photos)?meta.photos:[],audio:meta.audio||undefined,video:meta.video||undefined};
   if(ex){if(ex.locked&&!ex.__open)continue;Object.assign(ex,o);upd++}else{S.journal.push({id:meta.id||uid(),pin:false,...o});add++}}
  else if(sec==='pages'){const ex=meta.id&&S.notes.find(n=>n.id===meta.id);const o={t:title||f.name.split('/').pop().replace(/\.md$/,''),body:body.replace(/\n$/,''),icon:meta.icon||'',parent:meta.parent||'',tags:meta.tags||'',cover:meta.cover||'',u:Date.now()};
   if(ex){Object.assign(ex,o,{trashed:false});upd++}else{S.notes.push({id:meta.id||uid(),...o});add++}}
  else if(sec==='writing'){S.docs=S.docs||[];const ex=meta.id&&S.docs.find(d=>d.id===meta.id);const o={t:title,body:body.replace(/\n$/,''),type:meta.type||'note',props:meta.props||{},u:Date.now()};
   if(ex){Object.assign(ex,o);upd++}else if(meta.v){S.docs.push({id:meta.id||uid(),v:meta.v,...o});add++}}}
 return {add,upd}}
function importCSV(text){const R=parseCSV(text);if(!R.length)return null;const k=Object.keys(R[0]);let add=0;
 if(k.includes('w')&&k.includes('m')){const have=new Set(S.words.map(w=>w.w));R.forEach(r=>{if(!r.w||have.has(r.w))return;have.add(r.w);S.words.push(normW({id:uid(),w:r.w,r:r.r||'',m:r.m||'',ex:r.ex||'',l:r.l||detectL(r.w),tag:r.tag||'',d:r.d||TODAY(),due:r.due||TODAY(),box:+r.box||0}));add++});return {kind:'Үгийн сан',add}}
 if(k.includes('amt')&&k.includes('type')){ensX();const key=t=>[t.d,t.type,+t.amt,t.cat,t.note||''].join('|'),have=new Set(S.money.tx.map(key));
  R.forEach(r=>{const t={id:uid(),d:r.d||TODAY(),type:r.type==='in'?'in':'out',amt:+String(r.amt).replace(/[^\d.\-]/g,'')||0,cat:r.cat||'other',note:r.note||''};if(!t.amt||have.has(key(t)))return;have.add(key(t));S.money.tx.push(t);add++});return {kind:'Мөнгө',add}}
 return null}

/* ---------- Татах / хуваалцах ---------- */
async function saveFile(blob,name){
 if(isIOS&&isStandalone()&&navigator.canShare){const f=new File([blob],name,{type:blob.type});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e&&e.name==='AbortError')return}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('⇩ '+name)}
const stamp=()=>TODAY();
function exportPanel(){return `<div class="pn studs"><h3><span class="g">⇩</span>Экспорт ба импорт</h3>
 <p class="muted" style="font-size:12.5px;margin-top:0">Өгөгдөл чинь чинийх: бүгдийг нээлттэй форматаар (JSON, Markdown, CSV) татаж, буцааж оруулж болно.</p>
 <div class="ex-grid"><button class="btn" data-a="exJSON">⇩ Бүгд · JSON</button><button class="btn" data-a="exMD">⇩ Тэмдэглэл, хуудас, зохиол · Markdown zip</button>
  <button class="btn" data-a="exWords">⇩ Үгийн сан · CSV</button><button class="btn" data-a="exMoney">⇩ Мөнгө · CSV</button></div>
 <label class="btn red" style="margin-top:10px;display:inline-flex"><input type="file" id="exIn" accept=".json,.zip,.csv,.md,application/json,application/zip,text/csv" hidden>⇧ Файлаас импортлох</label>
 <p class="muted" style="font-size:11.5px;margin:10px 0 0">JSON импорт бүх өгөгдлийг солино (өмнөх төлөв автоматаар нөөцлөгдөнө). Markdown, CSV импорт шинэ зүйлийг нэмж, ижил id-тайг шинэчилнэ. Зураг, дуу, видео Supabase Storage-д хадгалагдсан хэвээр.</p></div>`}
const _vSysEx=V.system;
V.system=()=>{const h=_vSysEx(),k='<div class="pn studs"><h3><span class="g">⌘</span>Товчлол</h3>',i=h.indexOf(k);const p=exportPanel();return i<0?h+p:h.slice(0,i)+p+h.slice(i)};
Object.assign(A,{
 exJSON:()=>saveFile(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),`azath0th-${stamp()}.json`),
 exMD:()=>saveFile(zipFiles(mdFiles()),`azath0th-markdown-${stamp()}.zip`),
 exWords:()=>saveFile(new Blob([toCSV(['w','r','m','ex','l','tag','d','due','box'],S.words)],{type:'text/csv'}),`azath0th-ugiin-san-${stamp()}.csv`),
 exMoney:()=>{ensX();saveFile(new Blob([toCSV(['d','type','amt','cat','note'],S.money.tx)],{type:'text/csv'}),`azath0th-mongo-${stamp()}.csv`)},
});
document.addEventListener('change',async e=>{if(e.target.id!=='exIn')return;const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(/\.json$/i.test(f.name)||f.type==='application/json'){let o=JSON.parse(await f.text());if(o&&o.tables&&Array.isArray(o.tables.ws)&&o.tables.ws[0])o=o.tables.ws[0].data; /* автомат нөөцийн файл */
   if(!o||!Array.isArray(o.tasks))throw new Error('json');
   if(!confirm('JSON нөөцөөр одоогийн бүх өгөгдлийг солих уу? (Одоогийн төлөв az_bak_import нэрээр нөөцлөгдөнө)'))return;
   if(!bakOr())return;S=merge(o);applyPrefs();save();route();toast('JSON-оос сэргээлээ')}
  else if(/\.zip$/i.test(f.name)){const r=importMD(await unzipFiles(await f.arrayBuffer()));save();route();toast(`Markdown: ${r.add} шинэ, ${r.upd} шинэчилсэн`)}
  else if(/\.md$/i.test(f.name)){const r=importMD([{name:'pages/'+f.name,text:await f.text()}]);save();route();toast(`Markdown: ${r.add} шинэ, ${r.upd} шинэчилсэн`)}
  else if(/\.csv$/i.test(f.name)){const r=importCSV(await f.text());if(!r)throw new Error('csv');save();route();toast(`${r.kind}: ${r.add} мөр нэмэгдлээ`)}
  else throw new Error('type');
 }catch(err){toast('Файлыг уншиж чадсангүй — формат шалгана уу')}});
