import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getFirestore,doc,getDoc,collection,getDocs,query,where,limit,onSnapshot}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import{getAuth,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFunctions,httpsCallable}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
const app=initializeApp({apiKey:"AIzaSyBcOYDfAVKXbkljsyRgI_0rjodBn678tCc",authDomain:"let-s-study-pro-course.firebaseapp.com",projectId:"let-s-study-pro-course",storageBucket:"let-s-study-pro-course.firebasestorage.app",appId:"1:474928293390:web:2bcc2aebf2351c12a9fe5f"});
const db=getFirestore(app),auth=getAuth(app),fn=getFunctions(app,"us-central1");
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=new URLSearchParams(location.search),id=P.get("id")||P.get("resourceId");
const isFree=r=>String(r.access||"free").toLowerCase()==="free"||!Number(r.price);
const price=r=>isFree(r)?"Free":`${r.currency||"TZS"} ${Number(r.price).toLocaleString()}`;
const toast=m=>{const t=document.createElement("div");t.className="resource-toast";t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),3200)};
const meta=(k,v,a="name")=>{let e=document.querySelector(`meta[${a}="${k}"]`);if(!e){e=document.createElement("meta");e.setAttribute(a,k);document.head.append(e)}e.content=v};
let user=null,r=null,owned=false,unsub=null;
function seo(){const url=`https://letsstudy.pro/resources-details.html?id=${id}`,im=r.thumbnail||"https://letsstudy.pro/og-resources.jpg",d=(r.description||r.title).slice(0,160);
 document.title=`${r.title} | LetsStudy Pro`;document.querySelector('link[rel=canonical]').href=url;
 meta("description",d);meta("og:title",r.title,"property");meta("og:description",d,"property");meta("og:image",im,"property");meta("og:url",url,"property");meta("twitter:image",im);
 const s=document.createElement("script");s.type="application/ld+json";s.textContent=JSON.stringify({"@context":"https://schema.org","@type":"LearningResource",name:r.title,description:r.description,image:im,url,educationalLevel:r.level,about:r.subject,keywords:r.tags,isAccessibleForFree:isFree(r),...(!isFree(r)&&{offers:{"@type":"Offer",price:r.price,priceCurrency:r.currency||"TZS"}}),publisher:{"@type":"Organization",name:"LetsStudy Pro"}});document.head.append(s)}
function render(){const tags=String(r.tags||"").split(",").map(t=>t.trim()).filter(Boolean);
 $("resCrumb").textContent=r.title;
 $("resMain").innerHTML=`<article class="resource-detail"><img class="resource-cover" alt="${esc(r.title)}" src="${esc(r.thumbnail||"")}"><div><span class="resource-stat">${esc(r.cat||"Resource")}</span><h1>${esc(r.title)}</h1><div class="resource-meta"><span>${esc(r.subject||"")}</span><span>${esc(r.level||"")}</span><span>${esc(r.type||"")}</span>${r.downloads?`<span>⬇ ${r.downloads}</span>`:""}</div><div class="resource-price">${owned&&!isFree(r)?"✅ Unlocked":price(r)}</div><p>${esc(r.description||"")}</p><div class="resource-meta">${tags.map(t=>`<span class="resource-stat">#${esc(t)}</span>`).join("")}</div><div class="resource-actions"><button class="resource-btn" id="resGo">${isFree(r)||owned?"⬇ Download":"🔓 Unlock with Pesapal"}</button><button class="resource-btn ghost" id="resShare">Share</button></div><p class="resource-meta" style="margin-top:14px">🔒 Payments secured by Pesapal (M-Pesa, Tigo Pesa, Airtel Money, cards)</p></div></article>`;
 $("resShare").onclick=()=>{const u=`https://letsstudy.pro/r/${id}`;navigator.share?navigator.share({title:r.title,url:u}):navigator.clipboard.writeText(u).then(()=>toast("Link copied"))};
 $("resGo").onclick=async e=>{if(!user){location.href=`login.html?next=${encodeURIComponent("resources-details.html?id="+id)}`;return}
  e.target.disabled=true;try{
   if(isFree(r)||owned){const{data}=await httpsCallable(fn,"resourceDownload")({id});location.href=data.url;e.target.disabled=false}
   else{const{data}=await httpsCallable(fn,"resourceCheckout")({id});location.href=data.redirectUrl}
  }catch(er){toast(er.message||"Failed, try again");e.target.disabled=false}}}
async function more(){const s=await getDocs(query(collection(db,"resources"),where("published","==",true),where("cat","==",r.cat||""),limit(7)));
 const l=s.docs.filter(d=>d.id!==id).slice(0,6);if(!l.length)return;$("resMoreT").hidden=false;
 $("resMore").innerHTML=l.map(d=>{const x=d.data();return`<a class="resource-card" href="resources-details.html?id=${d.id}" style="text-decoration:none"><span class="resource-badge${isFree(x)?"":" paid"}">${price(x)}</span><img class="resource-thumb" loading="lazy" alt="${esc(x.title)}" src="${esc(x.thumbnail||"")}"><div class="resource-info"><h3>${esc(x.title)}</h3></div></a>`}).join("")}
function watch(){unsub&&unsub();if(!user||isFree(r))return;
 unsub=onSnapshot(doc(db,"resourceAccess",`${user.uid}_${id}`),s=>{const o=s.exists();if(o!==owned){owned=o;render();if(o&&P.get("paid"))toast("Payment confirmed ✅")}})}
onAuthStateChanged(auth,u=>{user=u;if(r){watch()}});
(async()=>{if(!id){$("resMain").innerHTML=`<p class="resource-empty">Resource not found.</p>`;return}
 const s=await getDoc(doc(db,"resources",id));if(!s.exists()||s.data().published===false){$("resMain").innerHTML=`<p class="resource-empty">Resource not found.</p>`;return}
 r=s.data();seo();render();watch();more()})().catch(()=>{$("resMain").innerHTML=`<p class="resource-empty">Could not load resource.</p>`});
