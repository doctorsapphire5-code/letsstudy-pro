// Deployed by .github/workflows/resource-deploy.yml
const {onCall,onRequest,HttpsError}=require("firebase-functions/v2/https");
const admin=require("firebase-admin");admin.initializeApp();const db=admin.firestore();
// Keys come from GitHub Secrets -> written to functions/.env by the deploy workflow
const KEY={value:()=>process.env.PESAPAL_KEY},SECRET={value:()=>process.env.PESAPAL_SECRET};
const API="https://pay.pesapal.com/v3/api",SITE="https://letsstudy.pro";   // sandbox: https://cybqa.pesapal.com/pesapalv3/api
const E=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const pp=async(path,body,token,method="POST")=>{const r=await fetch(API+path,{method,headers:{"Content-Type":"application/json",Accept:"application/json",...(token&&{Authorization:"Bearer "+token})},body:method==="POST"?JSON.stringify(body):undefined});return r.json()};
const tok=async()=>(await pp("/Auth/RequestToken",{consumer_key:KEY.value(),consumer_secret:SECRET.value()})).token;
const signed=async r=>{const[u]=await admin.storage().bucket().file(r.filePath).getSignedUrl({action:"read",expires:Date.now()+10*60*1000});return u};
const getUrl=async(r)=>r.filePath?signed(r):r.fileUrl;

exports.resourceCheckout=onCall(async({auth,data})=>{
 if(!auth)throw new HttpsError("unauthenticated","Login required");
 const s=await db.doc("resources/"+data.id).get();if(!s.exists||!s.data().published)throw new HttpsError("not-found","Resource not found");
 const r=s.data(),ref=`${data.id}_${auth.uid}_${Date.now()}`,t=await tok();
 const ipn=await pp("/URLSetup/RegisterIPN",{url:`${SITE}/api/resource-ipn`,ipn_notification_type:"GET"},t);
 await db.doc("resourceOrders/"+ref).set({resourceId:data.id,uid:auth.uid,amount:Number(r.price),currency:r.currency||"TZS",status:"pending",createdAt:admin.firestore.FieldValue.serverTimestamp()});
 const o=await pp("/Transactions/SubmitOrderRequest",{id:ref,currency:r.currency||"TZS",amount:Number(r.price),description:`Resource: ${r.title}`.slice(0,100),callback_url:`${SITE}/resources-details.html?id=${data.id}&paid=1`,notification_id:ipn.ipn_id,billing_address:{email_address:auth.token.email||"user@letsstudy.pro"}},t);
 if(!o.redirect_url)throw new HttpsError("internal","Pesapal error");
 await db.doc("resourceOrders/"+ref).update({trackingId:o.order_tracking_id});return{redirectUrl:o.redirect_url}});

// Pesapal IPN (GET) -> verify status server-side -> grant access
exports.resourceIpn=onRequest(async(q,res)=>{
 const{OrderTrackingId,OrderMerchantReference:ref,OrderNotificationType}=q.query;
 try{const st=await pp("/Transactions/GetTransactionStatus?orderTrackingId="+OrderTrackingId,null,await tok(),"GET");
  if(st.status_code===1){const o=(await db.doc("resourceOrders/"+ref).get()).data();
   await db.doc("resourceOrders/"+ref).update({status:"paid",paidAt:admin.firestore.FieldValue.serverTimestamp()});
   await db.doc(`resourceAccess/${o.uid}_${o.resourceId}`).set({uid:o.uid,resourceId:o.resourceId,orderId:ref,at:admin.firestore.FieldValue.serverTimestamp()})}}catch(e){console.error(e)}
 res.json({orderNotificationType:OrderNotificationType,orderTrackingId:OrderTrackingId,orderMerchantReference:ref,status:200})});

exports.resourceDownload=onCall(async({auth,data})=>{
 if(!auth)throw new HttpsError("unauthenticated","Login required");
 const r=(await db.doc("resources/"+data.id).get()).data();if(!r)throw new HttpsError("not-found","Not found");
 const free=String(r.access||"free").toLowerCase()==="free"||!Number(r.price);
 if(!free&&!(await db.doc(`resourceAccess/${auth.uid}_${data.id}`).get()).exists)throw new HttpsError("permission-denied","Payment required");
 await db.doc("resources/"+data.id).update({downloads:admin.firestore.FieldValue.increment(1)}).catch(()=>{});
 return{url:await getUrl(r)}});

// SEO + share preview: /r/{id}  -> OG image = that document's own thumbnail
exports.resourceShare=onRequest(async(q,res)=>{
 const id=q.path.split("/").filter(Boolean).pop(),s=await db.doc("resources/"+id).get();
 if(!s.exists||!s.data().published)return res.status(404).send("Not found");
 const r=s.data(),u=`${SITE}/r/${id}`,im=r.thumbnail||`${SITE}/og-resources.jpg`,d=E((r.description||r.title).slice(0,160));
 const ld={"@context":"https://schema.org","@type":"LearningResource",name:r.title,description:r.description,image:im,url:u,educationalLevel:r.level,about:r.subject,keywords:r.tags,isAccessibleForFree:String(r.access||"free")==="free",...(Number(r.price)&&{offers:{"@type":"Offer",price:r.price,priceCurrency:r.currency||"TZS",availability:"https://schema.org/InStock"}}),publisher:{"@type":"Organization",name:"LetsStudy Pro"}};
 res.set("Cache-Control","public,max-age=600,s-maxage=3600").send(`<!DOCTYPE html><html lang="sw"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(r.title)} | LetsStudy Pro</title><meta name="description" content="${d}"><link rel="canonical" href="${u}"><meta property="og:type" content="article"><meta property="og:title" content="${E(r.title)}"><meta property="og:description" content="${d}"><meta property="og:image" content="${E(im)}"><meta property="og:url" content="${u}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${E(im)}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script></head><body><h1>${E(r.title)}</h1><img src="${E(im)}" alt="${E(r.title)}" width="600"><p>${E(r.description)}</p><a href="${SITE}/resources-details.html?id=${id}">Open resource</a><script>location.replace("${SITE}/resources-details.html?id=${id}")</script></body></html>`)});

exports.resourceSitemap=onRequest(async(q,res)=>{
 const s=await db.collection("resources").where("published","==",true).get();
 res.type("xml").send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${s.docs.map(d=>`<url><loc>${SITE}/r/${d.id}</loc>${d.data().thumbnail?`<image:image><image:loc>${E(d.data().thumbnail)}</image:loc></image:image>`:""}</url>`).join("")}</urlset>`)});
