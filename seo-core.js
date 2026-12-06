/* Add to EVERY page: <script src="/seo-core.js" defer></script>
   Clean self-canonical, noindex for private pages, breadcrumbs, Organization + WebSite search schema on home. */
(()=>{const S="https://letsstudy.pro",d=document,p=location.pathname.replace(/\/index\.html$/,"/")||"/",keep=["id","blogId","courseId"];
const PRIVATE=/^\/(auth|login|register|forgot-password|reset-password|dashboard|profile|account|settings|edit-profile|notifications|messages|resource-downloads|resource-admin|admin)/;
const q=new URLSearchParams(location.search),k=new URLSearchParams();keep.forEach(x=>q.get(x)&&k.set(x,q.get(x)));
const url=S+p+(k.toString()?"?"+k:"");
let c=d.querySelector('link[rel=canonical]');if(!c){c=d.createElement("link");c.rel="canonical";d.head.append(c)}c.href=url;
if(PRIVATE.test(p)){let m=d.querySelector('meta[name=robots]');if(!m){m=d.createElement("meta");m.name="robots";d.head.append(m)}m.content="noindex,nofollow";return}
const add=o=>{const s=d.createElement("script");s.type="application/ld+json";s.textContent=JSON.stringify(o);d.head.append(s)};
if(p==="/"){add({"@context":"https://schema.org","@type":"Organization",name:"LetsStudy Pro",url:S+"/",logo:S+"/og-resources.jpg"});
 add({"@context":"https://schema.org","@type":"WebSite",name:"LetsStudy Pro",url:S+"/",potentialAction:{"@type":"SearchAction",target:S+"/search.html?q={search_term_string}","query-input":"required name=search_term_string"}})}
else{const n=p.replace(/\.html$/,"").split("/").filter(Boolean).pop()||"";
 add({"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:S+"/"},{"@type":"ListItem",position:2,name:(d.title.split("|")[0]||n).trim(),item:url}]})}
})();
