// After deploy: IndexNow (Bing/Yandex/etc), Search Console sitemap submit, optional Google Indexing API for job pages
import fs from "fs";import{GoogleAuth}from"google-auth-library";
const SITE="https://letsstudy.pro",KEY=process.env.INDEXNOW_KEY,ch=JSON.parse(fs.readFileSync("seo-build/changed.json","utf8"));
const urls=[...new Set([SITE+"/",...ch.map(c=>c.loc)])];
if(KEY)for(let i=0;i<urls.length;i+=9000){const r=await fetch("https://api.indexnow.org/indexnow",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({host:"letsstudy.pro",key:KEY,keyLocation:`${SITE}/${KEY}.txt`,urlList:urls.slice(i,i+9000)})});console.log("IndexNow",r.status)}
const g=await new GoogleAuth({credentials:JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT),scopes:["https://www.googleapis.com/auth/webmasters","https://www.googleapis.com/auth/indexing"]}).getClient();
try{const r=await g.request({method:"PUT",url:`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(process.env.GSC_SITE||"sc-domain:letsstudy.pro")}/sitemaps/${encodeURIComponent(SITE+"/sitemap-index.xml")}`});console.log("Search Console sitemap",r.status)}catch(e){console.error("GSC",e.message)}
// Google Indexing API is officially for JobPosting / livestream pages only. Enable just for careers that carry JobPosting JSON-LD.
if(process.env.GOOGLE_INDEXING_JOBS==="true")for(const u of ch.filter(c=>c.c==="careers").slice(0,150)){try{await g.request({method:"POST",url:"https://indexing.googleapis.com/v3/urlNotifications:publish",data:{url:u.loc,type:"URL_UPDATED"}})}catch(e){console.error("Indexing",e.message)}}
