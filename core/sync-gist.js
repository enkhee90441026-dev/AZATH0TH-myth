/* AZATH0TH · Миний Ертөнц — GitHub Gist синк (сонголттой)
   Энгийн (classic) script: бүх файл index.html-д заасан дарааллаар нэг глобал орчинд ачаалагдана. */
/* --- GitHub Gist синк --- */
let gBusy=false,gAgain=false,gT=null,gLast='';
function gistOn(){return !HOSTED&&!!LS.get(GTOK)}
async function gh(path,opt={}){
 const r=await fetch('https://api.github.com'+path,{...opt,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+LS.get(GTOK),...(opt.body?{'Content-Type':'application/json'}:{})}});
 if(r.status===401)throw {code:'gh_auth'};if(r.status===403)throw {code:'gh_perm'};if(r.status===404)throw {code:'gh_404'};if(!r.ok)throw {code:'gh_err'};
 return r.json();
}
function ghErr(e){return {gh_auth:'GitHub token буруу эсвэл хугацаа нь дууссан',gh_perm:'Token-д Gist бичих эрх алга (Gists: Read and write)',gh_404:'Gist олдсонгүй'}[e&&e.code]||'GitHub-тай холбогдож чадсангүй'}
async function gistFind(){const list=await gh('/gists?per_page=100');const g=(list||[]).find(x=>x.files&&x.files[GFILE]);if(g)LS.set(GID,g.id);return !!g}
async function gistPull(){
 const id=LS.get(GID);if(!id)return false;
 const g=await gh('/gists/'+id);const f=g.files&&g.files[GFILE];if(!f)return false;
 const txt=f.truncated?await (await fetch(f.raw_url)).text():f.content;
 const R=JSON.parse(txt),seen=LS.get(GSEEN),mod=LS.get(GMOD);
 if(!R||!R.state||R.at===seen)return false;
 if(seen&&mod>seen&&mod>R.at)return false; /* энэ төхөөрөмж дээрх өөрчлөлт шинэ — түүнийг илгээнэ */
 S=merge(R.state);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
 LS.set(GSEEN,R.at);LS.set(GMOD,R.at);applyPrefs();if(!typing()&&!modalOpen())route();
 return true;
}
async function gistPush(){
 const at=new Date().toISOString(),body={description:'AZATH0TH workspace (хувийн синк)',files:{[GFILE]:{content:JSON.stringify({v:1,at,state:S})}}};
 const id=LS.get(GID);
 if(id)await gh('/gists/'+id,{method:'PATCH',body:JSON.stringify(body)});
 else{const g=await gh('/gists',{method:'POST',body:JSON.stringify({...body,public:false})});LS.set(GID,g.id)}
 LS.set(GSEEN,at);if(LS.get(GMOD)<=at)LS.set(GMOD,at);
}
async function gistSync(){
 if(!gistOn())return;if(gBusy){gAgain=true;return}
 gBusy=true;setSync('local','Синк хийж байна…');
 try{
  if(!LS.get(GID))await gistFind();
  const took=await gistPull();
  if(!took&&(!LS.get(GSEEN)||LS.get(GMOD)>LS.get(GSEEN)))await gistPush();
  gLast=new Date().toISOString();setSync('cloud','Gist-д хадгалагдсан');
 }catch(e){setSync('err',ghErr(e))}
 gBusy=false;if(gAgain){gAgain=false;gistSync()}
}
function gistQueue(){LS.set(GMOD,new Date().toISOString());clearTimeout(gT);gT=setTimeout(gistSync,2500)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&gistOn())gistSync()});

Object.assign(A,{
 ghConnect:async()=>{const i=$('#ghTok'),tok=i?i.value.trim():'';if(!tok){toast('GitHub token-оо оруулна уу');return}
  LS.set(GTOK,tok);LS.set(GID,'');LS.set(GSEEN,'');toast('Холбогдож байна…');
  try{await gh('/gists?per_page=1');await gistSync();toast(LS.get(GID)?'Gist синк асаалттай':'Холбогдлоо')}
  catch(e){LS.set(GTOK,'');toast(ghErr(e))}
  route()},
 ghSync:async()=>{await gistSync();route()},
 ghOff:()=>{if(!confirm('Gist синкийг салгах уу? Энэ төхөөрөмж дээрх өгөгдөл хэвээр үлдэнэ, Gist ч устахгүй.'))return;[GTOK,GID,GSEEN].forEach(k=>LS.set(k,''));setSync('local','Энэ төхөөрөмжид');route()},
 aiSave:()=>{const i=$('#aiKey'),k=i?i.value.trim():'';if(!/^sk-ant-/.test(k)){toast('Anthropic API түлхүүр sk-ant- гэж эхэлнэ');return}LS.set(AKEY,k);enableLocalAI();route();toast('Claude AI асаалттай')},
 aiOff:()=>{LS.set(AKEY,'');enableLocalAI();route();toast('API түлхүүр устгагдлаа')},
});
function syncPanel(){
 if(HOSTED)return '';
 const gid=LS.get(GID),ak=LS.get(AKEY);
 return `<div class="pn studs"><h3><span class="g">☁</span>Синк ба AI</h3>
  <p class="muted" style="font-size:12.5px;margin-top:0">Хуудсыг claude.ai-гаас гадуур (GitHub Pages, Vercel, өөрийн домэйн) нээсэн үед төхөөрөмж хооронд синк хийх, AI ашиглахын тулд энд тохируулна. Түлхүүрүүд зөвхөн энэ хөтөчид хадгалагдах бөгөөд нөөц хуулбар, Gist-д ордоггүй.</p>
  <div class="lbl" style="margin:12px 0 8px">GitHub Gist синк</div>
  ${gistOn()?`<div class="sw"><div>Холбогдсон<small>${gid?'Хувийн Gist · '+esc(gid.slice(0,8))+'…':'Gist үүсээгүй байна'}${gLast?' · сүүлд '+new Date(gLast).toLocaleTimeString():''}</small></div><span class="tag hot">ON</span></div>
   <div class="row" style="flex-wrap:wrap;gap:6px"><button class="btn sm red" data-a="ghSync">Одоо синк хийх</button><button class="btn sm" data-a="ghOff">Салгах</button></div>`
  :`<div class="row" style="gap:6px"><input class="in" id="ghTok" type="password" autocomplete="off" placeholder="GitHub token (github_pat_… эсвэл ghp_…)"><button class="btn sm red" data-a="ghConnect">Холбох</button></div>`}
  <details class="how" style="margin-top:10px"><summary>Token хэрхэн авах вэ?</summary>
   <p>1. <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com → Settings → Fine-grained tokens</a> руу орно.</p>
   <p>2. <b>Account permissions → Gists → Read and write</b> эрхийг л сонгоно (өөр эрх хэрэггүй). Хугацааг өөрөө сонгоно.</p>
   <p>3. Үүссэн token-оо энд буулгаж <b>Холбох</b>-ыг дарна. Өгөгдөл тань таны GitHub бүртгэлийн хувийн (secret) Gist-д хадгалагдана.</p>
   <p>Өөр төхөөрөмж дээр ижил token-оо оруулахад тэр Gist-ийг өөрөө олж, мэдээллээ татна.</p></details>
  <div class="orn">✦</div>
  <div class="lbl" style="margin-bottom:8px">Claude AI · Муза (зохиолын туслах)</div>
  ${ak?`<div class="sw"><div>API түлхүүр хадгалагдсан<small>${esc(ak.slice(0,10))}…${esc(ak.slice(-4))} · ${AI_MODEL}</small></div><button class="btn sm" data-a="aiOff">Устгах</button></div>`
  :`<div class="row" style="gap:6px"><input class="in" id="aiKey" type="password" autocomplete="off" placeholder="sk-ant-…"><button class="btn sm red" data-a="aiSave">Хадгалах</button></div>`}
  <details class="how" style="margin-top:10px"><summary>API түлхүүр хэрхэн авах вэ?</summary>
   <p>1. <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com → API keys</a> дээр шинэ түлхүүр үүсгэнэ.</p>
   <p>2. Billing хэсэгт кредит нэмж, <b>сарын зарцуулалтын хязгаар</b> тогтоогоорой. Хэрэглэсэн хэмжээгээрээ төлбөр гарна.</p>
   <p>3. Түлхүүр энэ хөтөчид л хадгалагдана. Бусадтай хуваалцдаг компьютер дээр бүү оруул.</p></details>
 </div>`;
}
