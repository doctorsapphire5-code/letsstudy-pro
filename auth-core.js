import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,sendEmailVerification,sendPasswordResetEmail,verifyPasswordResetCode,confirmPasswordReset,GoogleAuthProvider,signInWithPopup,signInWithRedirect,getRedirectResult}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFirestore,doc,getDoc,setDoc,serverTimestamp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyBcOYDfAVKXbkljsyRgI_0rjodBn678tCc",authDomain:"let-s-study-pro-course.firebaseapp.com",projectId:"let-s-study-pro-course",storageBucket:"let-s-study-pro-course.firebasestorage.app",appId:"1:474928293390:web:2bcc2aebf2351c12a9fe5f"});
const auth=getAuth(app),db=getFirestore(app),$=s=>document.querySelector(s),page=document.body.dataset.page,P=new URLSearchParams(location.search);
const E={"auth/invalid-credential":"Email or password is incorrect.","auth/wrong-password":"Email or password is incorrect.","auth/user-not-found":"Email or password is incorrect.","auth/invalid-email":"Enter a valid email address.","auth/user-disabled":"This account has been disabled. Contact support.","auth/email-already-in-use":"An account with this email already exists. Log in instead.","auth/weak-password":"Use at least 8 characters.","auth/too-many-requests":"Too many attempts. Wait a few minutes and try again.","auth/network-request-failed":"Network problem. Check your connection and try again.","auth/popup-closed-by-user":"","auth/cancelled-popup-request":"","auth/expired-action-code":"This link has expired. Request a new one.","auth/invalid-action-code":"This link is invalid or was already used."};
const why=e=>E[e.code]??"Something went wrong. Please try again.";
// Only same-site relative paths are allowed as redirect targets (blocks open redirects)
const next=()=>{const n=P.get("next")||"";return/^[a-z0-9][a-z0-9_\-.\/]*(\?\S*)?$/i.test(n)?n:"dashboard.html"};
const go=()=>location.replace(next());
let lock=false;
const msg=(t,ok)=>{const m=$("#msg");if(m){m.textContent=t||"";m.className="a-msg "+(t?(ok?"ok":"err"):"")}};
const busy=(b,on)=>{if(b)b.disabled=!!on};
async function ensureUser(u,p){try{const r=doc(db,"users",u.uid);if(!(await getDoc(r)).exists())await setDoc(r,{uid:u.uid,email:u.email||"",displayName:u.displayName||"",photoURL:u.photoURL||"",provider:p,createdAt:serverTimestamp()},{merge:true})}catch(_){}}
document.querySelectorAll("[data-keep]").forEach(a=>{if(P.get("next"))a.href+="?next="+encodeURIComponent(P.get("next"))});
document.querySelectorAll("[data-eye]").forEach(b=>b.onclick=()=>{const i=b.previousElementSibling,s=i.type==="password";i.type=s?"text":"password";b.textContent=s?"Hide":"Show";b.setAttribute("aria-label",s?"Hide password":"Show password")});
const gp=new GoogleAuthProvider();
document.querySelectorAll("[data-google]").forEach(b=>b.onclick=async()=>{lock=true;msg("");busy(b,1);
 try{const r=await signInWithPopup(auth,gp);await ensureUser(r.user,"google");go()}
 catch(e){if(["auth/popup-blocked","auth/operation-not-supported-in-this-environment"].includes(e.code)){signInWithRedirect(auth,gp);return}lock=false;busy(b,0);msg(why(e))}});
getRedirectResult(auth).then(async r=>{if(r){lock=true;await ensureUser(r.user,"google");go()}}).catch(e=>msg(why(e)));
onAuthStateChanged(auth,u=>{if(u&&!lock&&["login","register","auth"].includes(page))go()});
const pw=$("#pw"),bar=$("#meter i");
if(pw&&bar)pw.oninput=()=>{const v=pw.value;let s=0;if(v.length>=8)s++;if(/[a-z]/.test(v)&&/[A-Z]/.test(v))s++;if(/\d/.test(v))s++;if(/[^A-Za-z0-9]/.test(v))s++;bar.style.width=s*25+"%"};
const F=$("#f");
if(F)F.onsubmit=async e=>{e.preventDefault();msg("");const b=F.querySelector("[type=submit]"),em=$("#email").value.trim(),pv=$("#pw").value;busy(b,1);lock=true;
 try{
  if(page==="login"){await signInWithEmailAndPassword(auth,em,pv)}
  else{if(pv.length<8)throw{code:"auth/weak-password"};if(!$("#terms").checked)throw{code:"x/terms"};
   const c=await createUserWithEmailAndPassword(auth,em,pv);await updateProfile(c.user,{displayName:$("#name").value.trim()});await ensureUser(c.user,"password");sendEmailVerification(c.user).catch(()=>{})}
  go()}
 catch(er){lock=false;busy(b,0);msg(er.code==="x/terms"?"Please accept the Terms to continue.":why(er))}};
if(page==="reset"){const mode=P.get("mode"),code=P.get("oobCode");
 if(mode==="resetPassword"&&code){$("#ask").classList.add("hide");$("#set").classList.remove("hide");
  verifyPasswordResetCode(auth,code).then(x=>{$("#who").textContent=x}).catch(e=>{msg(why(e));$("#set").classList.add("hide");$("#retry").classList.remove("hide")});
  $("#set").onsubmit=async e=>{e.preventDefault();const v=$("#pw").value,b=e.target.querySelector("[type=submit]");if(v.length<8)return msg("Use at least 8 characters.");busy(b,1);
   try{await confirmPasswordReset(auth,code,v);$("#set").classList.add("hide");$("#done").classList.remove("hide");msg("Password updated. You can log in now.",1)}catch(er){busy(b,0);msg(why(er))}}}
 else $("#ask").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("[type=submit]");busy(b,1);msg("");
  try{await sendPasswordResetEmail(auth,$("#email").value.trim(),{url:location.origin+"/login.html"})}catch(er){if(er.code!=="auth/user-not-found"){busy(b,0);return msg(why(er))}}
  msg("If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.",1);busy(b,0)}}
