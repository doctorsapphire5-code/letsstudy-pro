import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getFirestore,collection,getDocs,query,where}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{getAuth,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFunctions,httpsCallable}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
const app=initializeApp({apiKey:"AIzaSyBcOYDfAVKXbkljsyRgI_0rjodBn678tCc",authDomain:"let-s-study-pro-course.firebaseapp.com",projectId:"let-s-study-pro-course",storageBucket:"let-s-study-pro-course.firebasestorage.app",appId:"1:474928293390:web:2bcc2aebf2351c12a9fe5f"});
const db=getFirestore(app),auth=getAuth(app),fn=getFunctions(app,"us-central1");
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let all=[],cat="All",user=null;onAuthStateChanged(auth,u=>user=u);
const isFree=r=>String(r.access||"free").toLowerCase()==="free"||!Number(r.price);
const fmt=r=>isFree(r)?"Free":`${r.currency||"TZS"} ${Number(r.price).toLocaleString()}`;
const toast=m=>{const t=document.createElement("div");t.className="resource-toast";t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)};
// Each document's preview image comes from its own record (thumbnail) and its own id-based share page (/r/{id})
const img=r=>r.thumbnail||`https://letsstudy.pro/resource-og/${r.id}.jpg`;
async function load(){const s=await getDocs(query(collection(db,"resources"),where("published","==",true)));all=s.docs.map(d=>({id:d.id,...d.data()}));
 $("resStat").textContent=`${all.length} resources`;
 const cats=["All",...new Set(all.map(r=>r.cat).filter(Boolean))];
 $("resChips").innerHTML=cats.map(c=>`<button class="resource-chip${c===cat?" on":""}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
 draw();const id=new URLSearchParams(location.search).get("id");if(id)open(id)}
function draw(){const q=$("resQ").value.toLowerCase();
 const list=all.filter(r=>(cat==="All"||r.cat===cat)&&(`${r.title} ${r.subject} ${r.tags} ${r.description}`.toLowerCase().includes(q)))
 .sort((a,b)=>(b.isFeatured?1:0)-(a.isFeatured?1:0));
 $("resGrid").innerHTML=list.length?list.map(r=>`<button class="resource-card" data-id="${r.id}"><span class="resource-badge${isFree(r)?"":" paid"}">${fmt(r)}</span><img class="resource-thumb" loading="lazy" alt="${esc(r.title)}" src="${esc(img(r))}"><div class="resource-info"><h3>${esc(r.title)}</h3><div class="resource-meta"><span>${esc(r.subject||r.cat||"")}</span><span>${esc(r.level||"")}</span><span>${esc(r.type||"")}</span></div></div></button>`).join(""):`<div class="resource-empty">No resources found.</div>`}
function open(id){const r=all.find(x=>x.id===id);if(!r)return;history.replaceState(null,"",`?id=${id}`);document.title=`${r.title} | LetsStudy Pro`;
 $("resSheet").innerHTML=`<img alt="${esc(r.title)}" src="${esc(img(r))}"><div class="resource-body-in"><h2>${esc(r.title)}</h2><div class="resource-meta"><span>${esc(r.cat||"")}</span><span>${esc(r.subject||"")}</span><span>${esc(r.level||"")}</span></div><div class="resource-price">${fmt(r)}</div><p>${esc(r.description||"")}</p><div class="resource-actions"><button class="resource-btn" id="resGo">${isFree(r)?"⬇ Download free":"🔓 Unlock with Pesapal"}</button><button class="resource-btn ghost" id="resShare">Share</button><button class="resource-btn ghost" id="resX">Close</button></div></div>`;
 $("resDrawer").classList.add("open");
 $("resX").onclick=close;$("resShare").onclick=()=>{const u=`https://letsstudy.pro/r/${id}`;navigator.share?navigator.share({title:r.title,url:u}):navigator.clipboard.writeText(u).then(()=>toast("Link copied"))};
 $("resGo").onclick=async e=>{if(!user){location.href=`login.html?next=${encodeURIComponent("resource-store.html?id="+id)}`;return}
  e.target.disabled=true;try{
   if(isFree(r)){const{data}=await httpsCallable(fn,"resourceDownload")({id});location.href=data.url}
   else{const{data}=await httpsCallable(fn,"resourceCheckout")({id});location.href=data.redirectUrl}
  }catch(er){toast(er.message||"Failed, try again");e.target.disabled=false}}}
const close=()=>{$("resDrawer").classList.remove("open");history.replaceState(null,"","resource-store.html")};
$("resDrawer").onclick=e=>{if(e.target.id==="resDrawer")close()};
$("resQ").oninput=draw;
$("resChips").onclick=e=>{const c=e.target.dataset.c;if(!c)return;cat=c;document.querySelectorAll(".resource-chip").forEach(b=>b.classList.toggle("on",b.dataset.c===c));draw()};
$("resGrid").onclick=e=>{const c=e.target.closest(".resource-card");if(c)location.href="resources-details.html?id="+c.dataset.id};
$("resGrid").onmousemove=e=>{const c=e.target.closest(".resource-card");if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty("--mx",e.clientX-b.left+"px");c.style.setProperty("--my",e.clientY-b.top+"px")};
load().catch(()=>{$("resGrid").innerHTML=`<div class="resource-empty">Could not load resources.</div>`});
