// Reads Firestore, writes sitemap-*.xml + sitemap-index.xml + IndexNow key file (run from repo root)
import admin from "firebase-admin";import fs from "fs";
const SITE="https://letsstudy.pro",DAY=864e5,FORCE=["true","1"].includes(process.env.FORCE_ALL);
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db=admin.firestore(),X=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),wr=(f,x)=>fs.writeFileSync(f,x);
const PAGES=["/","/courses.html","/resources.html","/resource-store.html","/scholarships.html","/careers.html","/services.html","/skills.html","/videos.html","/teachers.html","/school-organization.html","/blog.html","/trending.html","/event.html","/sponsors.html","/ads.html","/community.html","/groups.html","/channels.html","/support.html","/how-it-works.html","/features.html","/solutions.html","/testimonials.html","/statistics.html","/contact.html","/security.html","/legal.html","/cookies.html","/copyright.html","/acceptable-use.html","/ai-tools.html","/ai-how-it-works.html","/ai-emerging-technology.html","/investment.html","/e-commerce.html"];
// [collection, detail page, id param]
const SRC=[["courses","course-details.html","id"],["resources","resources-details.html","id"],["scholarships","scholarship-details.html","id"],["careers","career-details.html","id"],["videos","video-details.html","id"],["businesses","business-details.html","id"],["marketplace","marketplace-details.html","id"],["marketing","marketing-details.html","id"],["blogPosts","blog-details.html","blogId"],["events","event-details.html","id"],["sponsors","sponsor-details.html","id"],["ads","ads-details.html","id"],["communityCategories","community-details.html","id"]];
const BAD=["draft","pending","rejected","disabled","private","archived","inactive","deleted","hidden"];
const T=v=>{const d=v?.toDate?v.toDate():v?new Date(v):null;return d&&!isNaN(d)?d:null};
const set=(items)=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${items.map(i=>`<url><loc>${X(i.loc)}</loc>${i.lm?`<lastmod>${i.lm.toISOString()}</lastmod>`:""}${i.img?`<image:image><image:loc>${X(i.img)}</image:loc></image:image>`:""}</url>`).join("\n")}\n</urlset>`;
const maps=["sitemap-pages.xml"],changed=[];
wr("sitemap-pages.xml",set(PAGES.map(p=>({loc:SITE+p}))));
for(const[c,page,param]of SRC){try{const items=[];
 (await db.collection(c).get()).forEach(d=>{const x=d.data();
  if(x.published===false||x.isPublished===false||x.active===false||BAD.includes(String(x.status||"").toLowerCase()))return;
  const lm=T(x.updatedAt)||T(x.publishedAt)||T(x.createdAt),img=[x.thumbnail,x.imageUrl,x.image,x.coverImage,x.logo].find(v=>typeof v==="string"&&v.startsWith("https:")),loc=`${SITE}/${page}?${param}=${encodeURIComponent(d.id)}`;
  items.push({loc,lm,img});if(FORCE||(lm&&Date.now()-lm<3*DAY))changed.push({loc,c})});
 if(!items.length)continue;wr(`sitemap-${c}.xml`,set(items.slice(0,45000)));maps.push(`sitemap-${c}.xml`);console.log(c,items.length)}catch(e){console.error("skip",c,e.message)}}
wr("sitemap-index.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${maps.map(m=>`<sitemap><loc>${SITE}/${m}</loc><lastmod>${new Date().toISOString()}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>`);
if(process.env.INDEXNOW_KEY)wr(`${process.env.INDEXNOW_KEY}.txt`,process.env.INDEXNOW_KEY);
wr("seo-build/changed.json",JSON.stringify(changed));console.log("sitemaps",maps.length,"changed",changed.length);
