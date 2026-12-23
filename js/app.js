const SLIP="assets/sample-slip.jpg";
const KEY="bakeryTally.v2";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const peso=n=>"₱"+Math.round(n).toLocaleString("en-PH");
const DEN=[1000,500,200,100,50,20];
const ICON={
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
 mine:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
 inbox:'<path d="M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z"/>',
 log:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 pay:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
 dash:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'};
const TABS={tindero:[["scan","Submit"],["mine","My slips"]],admin:[["inbox","Approvals"],["log","Log"],["pay","Payroll"],["dash","Dashboard"],["set","Settings"]]};

function seed(){
  const raw=[[17,"AM",18,0,5,5],[17,"PM",6,5,3,16],[18,"AM",15,1,2,18],[18,"PM",6,0,2,23],[19,"AM",16,1,1,4],[19,"PM",6,0,0,13],[20,"AM",18,1,3,3],[20,"PM",7,0,2,17],[21,"AM",18,0,0,2],[21,"PM",7,0,1,16],[22,"AM",16,0,0,10],[22,"PM",6,0,2,9],[23,"AM",17,0,0,0],[23,"PM",6,0,3,22],[24,"AM",17,0,4,12],[24,"PM",6,0,4,4],[25,"AM",17,2,2,16],[25,"PM",6,0,1,16],[26,"AM",16,0,3,16],[26,"PM",6,0,4,18],[27,"AM",20,0,3,17],[27,"PM",7,0,1,18],[28,"AM",20,0,4,2],[28,"PM",7,1,3,16],[29,"AM",17,0,1,24]];
  return {price:5,tray:25,branches:["Oppra","Branch 2"],me:null,
    users:[{n:"Admin",u:"admin",pin:"0000",role:"admin"},{n:"Erwin",u:"erwin",pin:"1111",role:"tindero",br:"Oppra",rate:300},{n:"Ana",u:"ana",pin:"2222",role:"tindero",br:"Oppra",rate:300}],
    adv:[{id:1,d:"2026-11-18",w:"Ana",a:100,note:"tatay"},{id:2,d:"2026-11-22",w:"Erwin",a:100,note:"tatay"}],
    entries:raw.map((r,i)=>{const am=r[1]=="AM",last=i==raw.length-1,dd=r[0]-22,cnt=r[0]>=26;
      const e={id:"s"+i,d:"2026-11-"+r[0],sh:r[1],br:"Oppra",w:am?"Ana":"Erwin",sT:r[2],sP:r[3],bT:r[4],bP:r[5],exp:0,expn:"",cash:null,coins:0,st:last?"pending":"approved",note:""};
      if(last){const sold=(r[2]*25+r[3])-(r[4]*25+r[5]);e.cash={1000:Math.floor(sold*5/1000)};e.coins=sold*5-e.cash[1000]*1000}
      return e}),
    ded:"1",seq:3};
}
let S;const photos={};
function load(){try{const t=localStorage.getItem(KEY);return t?JSON.parse(t):null}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}snap()}
const me=()=>S.users.find(u=>u.u==S.me);
const staff=()=>S.users.filter(u=>u.role=="tindero");
const isAdmin=()=>me()?.role=="admin";

function calc(e){
  const made=e.sT*S.tray+(+e.sP||0), left=e.bT*S.tray+(+e.bP||0), sold=made-left, sales=sold*S.price;
  const expected=sales-(+e.exp||0);
  const counted=e.cash?DEN.reduce((a,d)=>a+d*(+e.cash[d]||0),0)+(+e.coins||0):null;
  return {made,left,sold,sales,expected,counted,diff:counted==null?null:counted-expected,loss:left*S.price};
}
function toast(t){const el=$("toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),2200)}
const opts=(arr,sel)=>arr.map(v=>`<option${v==sel?" selected":""}>${esc(v)}</option>`).join("");
const fmtDay=d=>new Date(d+"T00:00").toLocaleDateString("en-PH",{weekday:"short",month:"short",day:"numeric"});
function today(){const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0")}
const stPill=e=>e.st=="pending"?`<span class="pill wait">waiting</span>`:e.st=="rejected"?`<span class="pill bad">sent back</span>`:`<span class="pill ok">approved</span>`;
function cashPill(c){return c.diff==null?`<span class="pill">no count</span>`:c.diff<0?`<span class="pill bad">short ${peso(-c.diff)}</span>`:c.diff>0?`<span class="pill">over ${peso(c.diff)}</span>`:`<span class="pill ok">cash matched</span>`}

/* ---------- login ---------- */
function renderLogin(){
  $("acctList").innerHTML=S.users.map(u=>`<button class="acct" data-u="${esc(u.u)}" data-p="${esc(u.pin)}"><span class="av ${u.role=="admin"?"adm":""}">${esc(u.n[0])}</span><span><b>${esc(u.n)}</b><br><span class="small">${u.role=="admin"?"Admin · sees everything":"Bakery staff · "+esc(u.br)}</span></span><span class="small">${esc(u.u)} / ${esc(u.pin)}</span></button>`).join("");
}
$("acctList").addEventListener("click",e=>{const b=e.target.closest(".acct");if(!b)return;const u=S.users.find(x=>x.u==b.dataset.u);if(!u)return;S.me=u.u;save();enter();toast("Signed in as "+u.n)});
$("loginForm").addEventListener("submit",e=>{e.preventDefault();
  const t=$("l-user").value.trim().toLowerCase(),pin=$("l-pin").value.trim();
  const u=S.users.find(x=>(x.u==t||x.n.toLowerCase()==t)&&x.pin==pin);
  if(!u){$("lErr").textContent="Wrong username or PIN.";return}
  S.me=u.u;$("l-pin").value="";$("lErr").textContent="";save();enter();});
$("logout").onclick=()=>{S.me=null;save();closeForm(true);enter()};

function enter(){$("toast").classList.remove("on");
  const u=me();
  $("logout").hidden=!u;$("nav").hidden=!u;
  if(!u){$("hdrSub").textContent="Sign in to start";renderLogin();show("login");return}
  $("hdrSub").textContent=u.role=="admin"?"Admin":`${u.n} · ${u.br} branch`;
  buildNav();go(TABS[u.role][0][0]);
}

/* ---------- navigation ---------- */
let view="login";
function buildNav(){
  const tabs=TABS[me().role];
  $("nav").innerHTML=tabs.map(([v,t])=>`<button data-v="${v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[v]}</svg>${t}${v=="inbox"?'<span class="badge" id="badge" hidden></span>':""}</button>`).join("");
  badge();
}
function badge(){const b=$("badge");if(!b)return;const n=S.entries.filter(e=>e.st=="pending").length;b.textContent=n;b.hidden=!n}
function show(v){view=v;document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id=="v-"+v));
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v==v))}
function go(v){
  const u=me();if(!u){show("login");return}
  if(!TABS[u.role].some(t=>t[0]==v)&&!(v=="scan"&&u.role=="admin"))v=TABS[u.role][0][0];
  show(v);
  ({scan:renderRecent,mine:renderMine,inbox:renderInbox,log:renderLog,pay:renderPay,dash:renderDash,set:renderSet})[v]?.();
  window.scrollTo(0,0);snap();
}
$("nav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;closeForm(true);go(b.dataset.v)});

/* ---------- submit form ---------- */
let editing=null, aiMode=false, curPhoto=null;
$("cashGrid").innerHTML=DEN.map(d=>`<div><label for="c-${d}">${d} ×</label><input id="c-${d}" type="number" min="0" inputmode="numeric"></div>`).join("")+`<div style="grid-column:1/-1"><label for="c-coins">Coins ₱</label><input id="c-coins" type="number" min="0" inputmode="numeric"></div>`;

function setForm(e){
  $("f-branch").innerHTML=opts(S.branches);$("f-tindero").innerHTML=opts(staff().map(w=>w.n));
  $("f-date").value=e.d;$("f-shift").value=e.sh;$("f-branch").value=e.br;$("f-tindero").value=e.w;
  ["sT","sP","bT","bP","exp","expn"].forEach(k=>$("f-"+k).value=e[k]??"");
  DEN.forEach(d=>$("c-"+d).value=e.cash&&e.cash[d]?e.cash[d]:"");$("c-coins").value=e.coins||"";
  live();
}
function readForm(){
  const cash={};let any=false;DEN.forEach(d=>{const v=+$("c-"+d).value||0;if(v){cash[d]=v;any=true}});
  const coins=+$("c-coins").value||0,u=me(),adm=isAdmin();
  return {d:$("f-date").value,sh:$("f-shift").value,br:adm?$("f-branch").value:u.br,w:adm?$("f-tindero").value:u.n,
    sT:+$("f-sT").value||0,sP:+$("f-sP").value||0,bT:+$("f-bT").value||0,bP:+$("f-bP").value||0,
    exp:+$("f-exp").value||0,expn:$("f-expn").value,cash:any||coins?cash:null,coins};
}
function live(){
  const e=readForm(),c=calc(e);
  $("calc").innerHTML=`<div class="l"><span>Made</span><b>${c.made} pcs</b></div><div class="l"><span>Bahaw</span><b>${c.left} pcs · −${peso(c.loss)}</b></div><div class="l"><span>Sold</span><b>${c.sold} pcs × ₱${S.price}</b></div><div class="l"><span>Less expenses</span><b>${peso(e.exp)}</b></div><div class="l" style="margin-top:6px;border-top:1px solid rgba(255,255,255,.25);padding-top:8px"><span>Should have</span><span class="big">${peso(c.expected)}</span></div><div class="l"><span>Cash counted</span><b>${c.counted==null?"not counted":peso(c.counted)}</b></div>`;
  let h="";
  if(c.sold<0)h=`<div class="warn">Bahaw is more than what was made. Check the trays.</div>`;
  else if(c.diff!=null&&c.diff<0){
    const pcs=-c.diff/S.price, fix=pcs%S.tray===0&&pcs/S.tray>=1?pcs/S.tray:0;
    h=`<div class="warn">Short ${peso(-c.diff)} (${pcs} pcs)${fix?`. That's exactly ${fix} tray${fix>1?"s":""}, so a tray number may be misread.`:"."}`+(fix?`<br><button type="button" id="fixBahaw">Change bahaw to ${e.bT+fix}-${e.bP}</button>`:"")+`</div>`;
  } else if(c.diff>0)h=`<div class="info">Over by ${peso(c.diff)}. Double-check the count.</div>`;
  else if(c.diff===0)h=`<div class="good">Cash matches. Ready to send.</div>`;
  $("check").innerHTML=h;
  const fb=$("fixBahaw");if(fb)fb.onclick=()=>{const p=(-c.diff/S.price)/S.tray;$("f-bT").value=e.bT+p;$("w-b").classList.remove("unsure");live();toast("Bahaw fixed")};
  snap();
}
$("entryForm").addEventListener("input",live);
$("entryForm").addEventListener("change",live);

function showForm(e,{ai=false,photo=null,edit=null}={}){
  aiMode=ai;editing=edit;curPhoto=photo;const adm=isAdmin(),u=me();
  show("scan");
  $("scanStart").hidden=true;$("scanRead").hidden=true;$("entryForm").hidden=false;
  $("aiPill").hidden=!ai;$("formHint").hidden=!ai;$("thumbWrap").hidden=!photo;if(photo)$("thumb").src=photo;
  $("adminWho").hidden=!adm;$("staffWho").hidden=adm;
  $("staffWho").innerHTML=adm?"":`<span class="av" style="width:32px;height:32px">${esc(u.n[0])}</span><span><b>${esc(u.n)}</b><br>${esc(u.br)} branch, from your account</span>`;
  const ent=edit&&S.entries.find(x=>x.id==edit);
  $("rejNote").hidden=!(ent&&ent.st=="rejected");if(ent&&ent.st=="rejected")$("rejNote").textContent="Sent back by admin: "+(ent.note||"no reason given");
  $("formTitle").textContent=adm&&edit?"Edit shift":ent&&ent.st=="rejected"?"Fix and resend":ai?"Check the numbers":"New slip";
  $("saveBtn").textContent=adm?(edit?"Save changes":"Save"):(ent?"Resend":"Submit");$("delBtn").hidden=!(adm&&edit);
  $("w-b").classList.toggle("unsure",ai);
  setForm(e);window.scrollTo(0,0);snap();
}
function closeForm(quiet){$("entryForm").hidden=true;$("scanStart").hidden=false;$("scanRead").hidden=true;editing=null;curPhoto=null;if(!quiet)snap()}
$("cancelForm").onclick=()=>{const adm=isAdmin(),was=editing;closeForm();go(adm?"log":was?"mine":"scan")};

let readT=null;
function aiRead(photo){
  $("scanStart").hidden=true;$("scanRead").hidden=false;$("slipImg").src=photo;
  const steps=["Reading slip…","Found: date and PM shift","Reading salansan and bahaw…","Counting cash…"];let i=0;
  $("readTxt").textContent=steps[0];clearInterval(readT);
  readT=setInterval(()=>{i++;if(i<steps.length){$("readTxt").textContent=steps[i];return}clearInterval(readT);
    const u=me();
    showForm({d:"2026-11-29",sh:"PM",br:u.br||S.branches[0],w:u.role=="admin"?"Erwin":u.n,sT:6,sP:0,bT:1,bP:22,exp:0,expn:"",cash:{100:2,50:2},coins:90},{ai:true,photo});
  },650);
}
$("useSample").onclick=()=>aiRead(SLIP);
$("photo").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>aiRead(r.result);r.readAsDataURL(f);e.target.value=""};
$("manual").onclick=()=>{const u=me();showForm({d:today(),sh:new Date().getHours()<12?"AM":"PM",br:u.br||S.branches[0],w:u.n,sT:"",sP:"",bT:"",bP:"",exp:"",expn:"",cash:null,coins:0})};

$("entryForm").addEventListener("submit",ev=>{
  ev.preventDefault();const e=readForm(),adm=isAdmin();if(!e.d){toast("Pick a date");return}
  if(editing){const x=S.entries.find(x=>x.id==editing);Object.assign(x,e);if(!adm){x.st="pending";x.note=""}toast(adm?"Changes saved":"Resent to admin")}
  else{
    const dup=S.entries.find(x=>x.d==e.d&&x.sh==e.sh&&x.br==e.br);
    if(dup&&dup.st=="approved"&&!adm){toast("This shift is already approved");return}
    const st=adm?"approved":"pending";
    if(dup)Object.assign(dup,e,{st,note:""}),curPhoto&&(photos[dup.id]=curPhoto);
    else{e.id="e"+(S.seq++);e.st=st;e.note="";S.entries.push(e);if(curPhoto)photos[e.id]=curPhoto}
    toast(adm?"Saved to log":"Sent! Waiting for admin");
  }
  save();badge();closeForm();go(adm?"log":"mine");
});
$("delBtn").onclick=()=>{const b=$("delBtn");if(b.dataset.sure!="1"){b.dataset.sure="1";b.textContent="Tap again to delete";setTimeout(()=>{b.dataset.sure="";b.textContent="Delete this entry"},3000);return}
  S.entries=S.entries.filter(x=>x.id!=editing);b.dataset.sure="";b.textContent="Delete this entry";save();badge();closeForm();go("log");toast("Deleted")};

/* ---------- staff: recent + my slips ---------- */
function entRow(e,showWho){const c=calc(e);
  return `<button class="ent" data-id="${esc(e.id)}"><span class="sh ${e.sh=="PM"?"pm":""}">${esc(e.sh)}</span><span><b>${peso(c.sales)}</b> <span class="small">· ${esc(fmtDay(e.d))}${showWho?" · "+esc(e.w):""}</span><br><span class="small">${e.sT}-${e.sP} made · ${e.bT}-${e.bP} bahaw · ${c.sold} sold</span></span>${stPill(e)}${e.st=="rejected"?`<span class="why">Sent back: ${esc(e.note||"no reason")} · tap to fix</span>`:""}</button>`}
const mine=()=>S.entries.filter(e=>e.w==me().n).sort((a,b)=>b.d.localeCompare(a.d)||b.sh.localeCompare(a.sh));
function renderRecent(){
  const u=me();$("hello").textContent=u.role=="admin"?"Add a slip":`Hi ${u.n}, send your slip`;
  const m=u.role=="admin"?[]:mine().slice(0,2);
  $("recent").innerHTML=m.length?`<div class="day" style="margin-top:20px">Your latest slips</div>`+m.map(e=>entRow(e)).join(""):"";
}
function renderMine(){$("mineList").innerHTML=mine().map(e=>entRow(e)).join("")||`<div class="empty"><b>No slips yet</b>Send your first one from Submit.</div>`}
function openStaff(id){const e=S.entries.find(x=>x.id==id);if(!e)return;
  if(e.st=="rejected"||e.st=="pending")showForm(e,{edit:e.id,photo:photos[e.id]});else toast("Approved slips can only be changed by admin")}
$("mineList").addEventListener("click",ev=>{const b=ev.target.closest(".ent");if(b)openStaff(b.dataset.id)});
$("recent").addEventListener("click",ev=>{const b=ev.target.closest(".ent");if(b)openStaff(b.dataset.id)});

/* ---------- admin: approvals ---------- */
function renderInbox(){
  const p=S.entries.filter(e=>e.st=="pending").sort((a,b)=>a.d.localeCompare(b.d));
  $("inboxTitle").textContent=p.length?`${p.length} remittance${p.length>1?"s":""} to check`:"All caught up";
  $("inboxList").innerHTML=p.map(e=>{const c=calc(e);return `<div class="ap" data-id="${esc(e.id)}">
  <div class="top"><div><b>${esc(e.w)}</b> <span class="small">· ${esc(e.br)}</span><div class="small">${esc(fmtDay(e.d))} · ${esc(e.sh)}</div></div><div style="text-align:right"><div class="amt">${c.counted==null?"—":peso(c.counted)}</div><div class="small">cash sent</div></div></div>
  <div class="lines"><span>Made</span><b>${e.sT}-${e.sP} · ${c.made} pcs</b><span>Bahaw</span><b>${e.bT}-${e.bP} · ${c.left} pcs</b><span>Should have</span><b>${peso(c.expected)}</b><span>Expenses</span><b>${peso(e.exp)}${e.expn?" · "+esc(e.expn):""}</b></div>
  <div style="margin-top:8px">${cashPill(c)}</div>
  ${photos[e.id]?`<img src="${photos[e.id]}" alt="Slip photo">`:""}
  <input class="fl" placeholder="Reason, if sending back" aria-label="Reason for sending back" data-r>
  <div class="acts"><button class="rej" data-a="rej">Send back</button><button class="pri" data-a="ok">Approve</button></div></div>`}).join("")||`<div class="empty"><b>Nothing waiting</b>New slips from the staff show up here.</div>`;
}
$("inboxList").addEventListener("click",ev=>{const b=ev.target.closest("button[data-a]");if(!b)return;
  const card=b.closest(".ap"),e=S.entries.find(x=>x.id==card.dataset.id);
  if(b.dataset.a=="ok"){e.st="approved";e.note="";toast("Approved")}
  else{const r=card.querySelector("[data-r]").value.trim();if(!r){toast("Add a reason first");card.querySelector("[data-r]").focus();return}e.st="rejected";e.note=r;toast("Sent back to "+e.w)}
  save();badge();renderInbox()});

/* ---------- admin: log ---------- */
function filtered(){const b=$("logBranch").value,w=$("logWho").value;return S.entries.filter(e=>(!b||e.br==b)&&(!w||e.w==w)).sort((a,b)=>b.d.localeCompare(a.d)||b.sh.localeCompare(a.sh))}
function renderLog(){
  const bv=$("logBranch").value,wv=$("logWho").value;
  $("logBranch").innerHTML=`<option value="">All branches</option>`+opts(S.branches,bv);
  $("logWho").innerHTML=`<option value="">All staff</option>`+opts(staff().map(w=>w.n),wv);
  let last="",h="";
  for(const e of filtered()){const c=calc(e);
    if(e.d!=last){last=e.d;h+=`<div class="day">${esc(fmtDay(e.d))}</div>`}
    h+=`<button class="ent" data-id="${esc(e.id)}"><span class="sh ${e.sh=="PM"?"pm":""}">${esc(e.sh)}</span><span><b>${peso(c.sales)}</b> <span class="small">· ${esc(e.w)} · ${esc(e.br)}</span><br><span class="small">${e.sT}-${e.sP} made · ${e.bT}-${e.bP} bahaw · ${c.sold} sold</span></span><span style="display:grid;gap:4px;justify-items:end">${e.st!="approved"?stPill(e):""}${cashPill(c)}</span></button>`;}
  $("logList").innerHTML=h||`<p class="mut">No shifts yet.</p>`;
}
$("logBranch").onchange=renderLog;$("logWho").onchange=renderLog;
$("logList").addEventListener("click",ev=>{const b=ev.target.closest(".ent");if(!b)return;const e=S.entries.find(x=>x.id==b.dataset.id);showForm(e,{edit:e.id,photo:photos[e.id]})});
$("copyCsv").onclick=async()=>{
  const rows=[["Date","Shift","Branch","Tindero","Status","Salansan trays","Salansan pcs","Bahaw trays","Bahaw pcs","Made pcs","Bahaw pcs total","Sold pcs","Sales","Expenses","Should have","Cash counted","Short/Over"]];
  for(const e of filtered()){const c=calc(e);rows.push([e.d,e.sh,e.br,e.w,e.st,e.sT,e.sP,e.bT,e.bP,c.made,c.left,c.sold,c.sales,e.exp,c.expected,c.counted??"",c.diff??""])}
  try{await navigator.clipboard.writeText(rows.map(r=>r.join("\t")).join("\n"));toast("Copied. Paste into Excel")}catch(e){toast("Copy was blocked here")}
};

/* ---------- admin: payroll ---------- */
const approved=()=>S.entries.filter(e=>e.st=="approved");
function cutoffs(){const set=new Set();for(const e of S.entries){const[y,m,d]=e.d.split("-");set.add(`${y}-${m}-${+d<=15?"A":"B"}`)}return[...set].sort().reverse()}
function cutLabel(k){const[y,m,h]=k.split("-");const mn=new Date(+y,+m-1,1).toLocaleDateString("en-PH",{month:"short"});const end=new Date(+y,+m,0).getDate();return h=="A"?`${mn} 1–15, ${y}`:`${mn} 16–${end}, ${y}`}
const inCut=(d,k)=>{const[y,m,h]=k.split("-");const[a,b,c]=d.split("-");return a==y&&b==m&&((+c<=15)==(h=="A"))};
function renderPay(){
  const cs=cutoffs(),cv=$("cutoff").value&&cs.includes($("cutoff").value)?$("cutoff").value:cs[0];
  $("cutoff").innerHTML=cs.map(k=>`<option value="${k}"${k==cv?" selected":""}>${cutLabel(k)}</option>`).join("");
  $("dedShort").value=S.ded;
  const pend=S.entries.filter(e=>e.st=="pending"&&cv&&inCut(e.d,cv)).length;
  $("payList").innerHTML=(pend?`<div class="info">${pend} slip${pend>1?"s":""} in this cutoff still waiting for approval, so they aren't counted yet.</div>`:"")+staff().map(w=>{
    const es=cv?approved().filter(e=>e.w==w.n&&inCut(e.d,cv)):[];
    const shorts=es.reduce((a,e)=>{const d=calc(e).diff;return a+(d<0?-d:0)},0);
    const adv=S.adv.filter(a=>a.w==w.n&&cv&&inCut(a.d,cv)).reduce((s,a)=>s+a.a,0);
    const gross=es.length*w.rate, net=gross-adv-(S.ded=="1"?shorts:0);
    const am=es.filter(e=>e.sh=="AM").length;
    return `<div class="pay"><div class="top"><div><b style="font-size:18px">${esc(w.n)}</b><div class="small">${esc(w.br)} · ${es.length} shifts (${am} AM, ${es.length-am} PM)</div></div><div class="net">${peso(net)}</div></div>
    <div style="margin-top:8px"><div class="pl"><span>${es.length} shifts × ${peso(w.rate)}</span><b>${peso(gross)}</b></div><div class="pl"><span>Cash advances</span><b>−${peso(adv)}</b></div><div class="pl"><span>Shortages${S.ded=="1"?"":" (not deducted)"}</span><b>${S.ded=="1"?"−":""}${peso(shorts)}</b></div></div></div>`}).join("");
  $("a-who").innerHTML=opts(staff().map(w=>w.n),$("a-who").value);if(!$("a-date").value)$("a-date").value=today();
  $("advList").innerHTML=S.adv.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(a=>`<div class="adv"><span>${esc(a.w)} <span class="small">· ${esc(fmtDay(a.d))}${a.note?" · "+esc(a.note):""}</span></span><b>${peso(a.a)}</b><button data-id="${a.id}" aria-label="Remove advance">Remove</button></div>`).join("")||`<p class="small">None yet.</p>`;
}
$("cutoff").onchange=renderPay;$("dedShort").onchange=()=>{S.ded=$("dedShort").value;save();renderPay()};
$("addAdv").onclick=()=>{const a=+$("a-amt").value;if(!a){toast("Enter an amount");return}S.adv.push({id:S.seq++,w:$("a-who").value,a,d:$("a-date").value||today(),note:$("a-note").value});$("a-amt").value="";$("a-note").value="";save();renderPay();toast("Advance added")};
$("advList").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;S.adv=S.adv.filter(a=>a.id!=b.dataset.id);save();renderPay()});

/* ---------- admin: dashboard ---------- */
function renderDash(){
  const bv=$("dBranch").value;$("dBranch").innerHTML=`<option value="">All branches</option>`+opts(S.branches,bv);
  const br=$("dBranch").value,sh=$("dShift").value,es=approved().filter(e=>(!br||e.br==br)&&(!sh||e.sh==sh));
  let sales=0,made=0,left=0,short=0;const days={};
  for(const e of es){const c=calc(e);sales+=c.sales;made+=c.made;left+=c.left;if(c.diff<0)short-=c.diff;
    const k=days[e.d]||(days[e.d]={sold:0,loss:0});k.sold+=c.sales;k.loss+=c.loss}
  const pct=made?left/made*100:0,dk=Object.keys(days).sort();
  let worst=null;for(const d of dk){const r=days[d].loss/(days[d].sold+days[d].loss);if(!worst||r>worst.r)worst={d,r}}
  $("dashTitle").textContent=made?`${pct.toFixed(1)}% of bread went bahaw`:"Dashboard";
  $("kpis").innerHTML=`<div class="kpi hero2"><div class="t">Approved sales · ${dk.length} days</div><div class="n">${peso(sales)}</div></div>
  <div class="kpi"><div class="t">Pieces sold</div><div class="n">${(made-left).toLocaleString()}</div></div>
  <div class="kpi"><div class="t">Lost to bahaw</div><div class="n">${peso(left*S.price)}</div></div>
  <div class="kpi"><div class="t">Worst day for bahaw</div><div class="n" style="font-size:20px">${worst?esc(fmtDay(worst.d))+" · "+(worst.r*100).toFixed(0)+"%":"—"}</div></div>
  <div class="kpi"><div class="t">Cash short</div><div class="n">${peso(short)}</div></div>`;
  const max=Math.max(1,...dk.map(d=>days[d].sold+days[d].loss));
  $("bars").innerHTML=dk.map(d=>{const x=days[d];return `<div class="bar"><span>${new Date(d+"T00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric"})}</span><span class="track"><i style="width:${x.sold/max*100}%;background:#2f9e5b"></i><i style="width:${x.loss/max*100}%;background:var(--gold)"></i></span><b style="text-align:right">${peso(x.sold)}</b></div>`}).join("")||`<p class="small">No approved slips yet.</p>`;
  const by={AM:{s:0,m:0,l:0},PM:{s:0,m:0,l:0}};
  for(const e of approved().filter(e=>!br||e.br==br)){const c=calc(e);by[e.sh].s+=c.sales;by[e.sh].m+=c.made;by[e.sh].l+=c.left}
  const mx=Math.max(1,by.AM.s,by.PM.s);
  $("ampm").innerHTML=["AM","PM"].map(k=>`<div class="bar"><span>${k}</span><span class="track"><i style="width:${by[k].s/mx*100}%;background:${k=="AM"?"#2f9e5b":"var(--main)"}"></i></span><b style="text-align:right">${peso(by[k].s)}</b></div><div class="small" style="margin:0 0 6px 62px">${by[k].m?(by[k].l/by[k].m*100).toFixed(1):0}% bahaw</div>`).join("");
}
$("dBranch").onchange=renderDash;$("dShift").onchange=renderDash;

/* ---------- admin: settings ---------- */
function renderSet(){
  $("s-price").value=S.price;$("s-tray").value=S.tray;
  $("wList").innerHTML=staff().map(w=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px;align-items:center;margin-top:8px"><span><b>${esc(w.n)}</b><br><span class="small">${esc(w.u)} · PIN ${esc(w.pin)} · ${esc(w.br)}</span></span><input type="number" min="0" data-u="${esc(w.u)}" value="${w.rate}" aria-label="Rate for ${esc(w.n)}"></div>`).join("");
  $("w-br").innerHTML=opts(S.branches);
  $("bList").textContent=S.branches.join(" · ");
}
$("s-price").onchange=()=>{S.price=+$("s-price").value||0;save();toast("Price updated")};
$("s-tray").onchange=()=>{S.tray=+$("s-tray").value||25;save();toast("Tray size updated")};
$("wList").addEventListener("change",e=>{const u=S.users.find(x=>x.u==e.target.dataset.u);if(u){u.rate=+e.target.value||0;save();toast("Rate saved")}});
$("addW").onclick=()=>{const n=$("w-name").value.trim(),pin=$("w-pin").value.trim();if(!n||!pin){toast("Name and PIN needed");return}
  const u=n.toLowerCase().replace(/\s+/g,"");if(S.users.some(x=>x.u==u)){toast("That name is taken");return}
  S.users.push({n,u,pin,role:"tindero",br:$("w-br").value,rate:+$("w-rate").value||300});["w-name","w-pin","w-rate"].forEach(i=>$(i).value="");save();renderSet();toast("Account added: "+u)};
$("addB").onclick=()=>{const n=$("b-name").value.trim();if(!n)return;S.branches.push(n);$("b-name").value="";save();renderSet()};
$("reset").onclick=()=>{const b=$("reset");if(b.dataset.sure!="1"){b.dataset.sure="1";b.textContent="Tap again to reset";setTimeout(()=>{b.dataset.sure="";b.textContent="Reset demo data"},3000);return}
  const who=S.me;S=seed();S.me=who;save();b.dataset.sure="";b.textContent="Reset demo data";badge();renderSet();toast("Demo data reset")};

/* ---------- boot + keep state across reloads ---------- */
function snap(){} // hook for live-reload state; not needed outside the demo
function start(){
  const ok=x=>x&&Array.isArray(x.users)&&Array.isArray(x.entries);
  S=ok(load())?load():seed();
  enter();
}
start();
