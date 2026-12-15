/* ===== 🎤 BOL KE ENTRY (Sagar, 15 Dec 2026) =====
   Phone ki home screen pe app icon dabake rakho → "Bol ke entry" (ya us shortcut ko alag icon bana lo) → bolo → AI entry banata hai → aap dekh ke Save.
   Speech: APK me phone ka apna Google voice (SvVoice plugin); Chrome me browser mic; dono na ho to keyboard ka 🎤.
   Entries "⚡ Jaldi hisaab" wale AI + review se hi bante hain: kuch bhi bina dikhaye save nahi hota. */
function svVoiceNative(){try{const C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform()&&C.isPluginAvailable&&C.isPluginAvailable("SvVoice"))return C.registerPlugin("SvVoice")}catch(_){}return null}
function svVoiceWeb(){return window.SpeechRecognition||window.webkitSpeechRecognition||null}
function svVoiceCan(){return !!(svVoiceNative()||svVoiceWeb())}
let svVoiceRec=null;
/* listen once; resolves with the text heard ("" if nothing) */
function svListen(onPart){const N=svVoiceNative();if(N)return N.listen({lang:"hi-IN",prompt:"Bolo… jaise: Aerova se 20 hazaar UPI aaye"}).then(r=>String((r&&r.text)||"").trim()).catch(()=>"");
  const R=svVoiceWeb();if(!R)return Promise.resolve(null);
  return new Promise(res=>{let fin="",done=false,t=null;const rec=new R();svVoiceRec=rec;rec.lang="hi-IN";rec.continuous=true;rec.interimResults=true;
    const end=()=>{if(done)return;done=true;clearTimeout(t);try{rec.stop()}catch(_){}svVoiceRec=null;res(fin.trim())};
    rec.onresult=e=>{let inter="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)fin+=x[0].transcript+" ";else inter+=x[0].transcript}onPart&&onPart((fin+inter).trim());clearTimeout(t);t=setTimeout(end,2600)};
    rec.onerror=()=>end();rec.onend=()=>end();try{rec.start();t=setTimeout(end,9000)}catch(_){end()}})}
function svVoiceStop(){try{svVoiceRec&&svVoiceRec.stop()}catch(_){}}
async function svVoiceInto(r,auto){const ta=r.querySelector("#bkTxt");const st=r.querySelector("#svvSt");if(!ta)return;
  if(!svVoiceCan()){if(st)st.innerHTML="Is phone me direct mic nahi chala — <b>keyboard ka 🎤</b> dabake bolo, phir “Samjho” dabao.";ta.focus();return}
  const base=ta.value.trim();r.classList.add("svv-on");if(st)st.innerHTML=`<span class="svvdot"></span> Sun raha hoon… bolna band karo, 2 second me apne aap samjhega`;
  const txt=await svListen(p=>{ta.value=(base?base+"\n":"")+p});r.classList.remove("svv-on");
  if(txt===null){if(st)st.textContent="Mic nahi mila — keyboard ka 🎤 use karo";return}
  if(!txt){if(st)st.textContent="Kuch sunai nahi diya — 🎤 dobara dabao";return}
  ta.value=(base?base+"\n":"")+txt;if(st)st.textContent="✓ Sun liya · AI samajh raha hai…";
  if(auto){const go=document.getElementById("bkGo");if(go&&!go.disabled)go.click()}}
function openVoice(){if(typeof openBulk!=="function")return;if(!sampleFn)return toast("AI load ho raha hai, 2 second baad 🎤 dobara dabao",true);openBulk();
  const box=document.querySelector("#bkTxt").parentElement;
  if(!document.getElementById("svvBar")){box.insertAdjacentHTML("afterbegin",`<div id="svvBar" class="svvbar"><button type="button" class="svvmic" data-svvmic="1" aria-label="Bolo">🎤</button><div><b>Bol ke entry</b><span class="sub" id="svvSt">Mic dabao aur bolo — jaise “Aerova Punjab se 20 hazaar UPI aaye, petrol 300 cash Vikas”</span></div></div>`)}
  setTimeout(()=>svVoiceInto(box,true),250)}
document.addEventListener("click",e=>{if(e.target.closest("[data-voice]")){e.preventDefault();openVoice();return}const m=e.target.closest("[data-svvmic]");if(m){const box=document.querySelector("#bkTxt");if(!box)return;const host=box.parentElement;if(host.classList.contains("svv-on")){svVoiceStop();return}svVoiceInto(host,true)}});
/* deep link: …/lekha/#mic (phone home-screen shortcut) */
function svMicLink(){if(location.hash!=="#mic")return;try{history.replaceState(null,"",location.pathname+location.search)}catch(_){location.hash=""}let n=0;
  const tryOpen=()=>{n++;const locked=document.body.classList.contains("locked");if(sampleFn&&!locked&&typeof openBulk==="function"){if(typeof view!=="undefined"&&view!=="home"&&typeof setView==="function")setView("home");openVoice();return}if(n<60)setTimeout(tryOpen,500)};setTimeout(tryOpen,600)}
window.svMicOpen=()=>{location.hash="#mic"};
window.addEventListener("hashchange",svMicLink);setTimeout(svMicLink,0);
/* floating 🎤 on the owner Lekha pages (not the team page) */
(function(){if(!/\/lekha\/(index\.html)?$/.test(location.pathname))return;const add=()=>{if(document.getElementById("svvFab"))return;const b=document.createElement("button");b.type="button";b.id="svvFab";b.className="svvfab";b.setAttribute("data-voice","1");b.setAttribute("aria-label","Bol ke entry");b.innerHTML="🎤<span>Bolo</span>";document.body.appendChild(b)};
  if(document.body)add();else document.addEventListener("DOMContentLoaded",add)})();
