const MISSIONS = [
  {title:"Los gastos, en orden y a tiempo",description:"Reflejo de gastos por departamento en la fecha pactada: el día 10 de cada mes.",photo:"assets/froi.png",who:"Froi",key:"EL",hint:"Artículo masculino singular que va antes de «Morralito».",hash:"737fdab9cd604c4018fb1bc5bbfffb38d9179609fa2306242a47a73d28a7183e"},
  {title:"Auditoría institucional finalizada",description:"Auditoría institucional finalizada y sin errores o inconsistencias materiales que impidan su funcionamiento.",photo:"assets/mer.png",who:"Mer",key:"MORRA",hint:"Las primeras cinco letras de la palabra «Morralito».",hash:"f007b173f908c45ac83a5c50e38c6b84886806d45133397298c2b828680b3005"},
  {title:"Cumplimiento del 100%",description:"Informe de cumplimiento de la Ley contra el Lavado de Dinero y Financiamiento al Terrorismo con 100% de cumplimiento.",photo:"assets/yoly.png",who:"Yoly",key:"LITO",hint:"Las últimas cuatro letras de la palabra «Morralito».",hash:"411c73d595b9b9045a0bf0d6adbd0912c2273eb8174d6b12668cbfc387551483"},
  {title:"Mundo Renovado, auditado a fondo",description:"Auditoría a fondo de Mundo Renovado sin errores o inconsistencias materiales.",photo:"assets/cris.png",who:"Cris",key:"ESTA",hint:"Conjuga el verbo «estar» para completar: «Él ___ contento».",hash:"26e5772df8421cc4f34a94d38eed35a2e6dc7e73ace7035e669fe89ea1244801"},
  {title:"Manuales actualizados y socializados",description:"Manuales actualizados y socializados con el personal.",photo:"assets/equipo.png",who:"TEAM",key:"DEBAJO",hint:"Lo contrario de «encima».",hash:"f097b7399886156518bf27159e5517417922ca07b559ef808c865dbda962db98"},
  {title:"Un equipo que hace que todo suceda",description:"Detrás de cada resultado hay coordinación, compromiso y trabajo compartido. Este logro es de todo el equipo.",photo:"assets/equipo.png",who:"TEAM",key:"DEUNARBOL",acceptedKeys:["DEUNARBOL", "UNARBOL"],hint:"¿Dónde exactamente? «de» + un artículo indefinido + algo que tiene raíces, tronco, ramas y hojas.",hash:"1bfc104d997e0eb394ef18cb6893502ce56e6ac44a6457ed93e724889a403304"}
];
const FRAGMENTS=["EL","MORRA","LITO","ESTÁ","DEBAJO","DE UN ÁRBOL"];
const FINAL_HASH="f8471cb22a21fea2de8e8b3ef70dc3642b4f203bbf2421454008807f37e2edeb";
const FINAL_MESSAGE="¡El Morralito de Logros está escondido debajo de un árbol! Pero… ¿de cuál? Usa la pista maestra.";
const BURLAS=["¡No me atraparás!","Ese Morralito de Logros ahora es mío 😏","¿Buscas algo? ¡Sigue intentando!","Las cuentas no cuadran sin mí","¡Atrápame si puedes!","¡Qué equipo tan distraído!"];
const $=id=>document.getElementById(id);
const normalize=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]/g,"");
// SHA-256 en JS puro: respaldo para cuando crypto.subtle no está disponible (páginas http:// fuera de localhost)
function sha256Fallback(str){
  const K=[],H=[];let n=2,c=0;const f=x=>(x-Math.floor(x))*4294967296|0;
  while(c<64){let p=true;for(let d=2;d*d<=n;d++)if(n%d===0){p=false;break;}if(p){if(c<8)H[c]=f(Math.pow(n,1/2));K[c++]=f(Math.pow(n,1/3));}n++;}
  const bytes=[...new TextEncoder().encode(str)],l=bytes.length*8;bytes.push(0x80);while(bytes.length%64!==56)bytes.push(0);
  for(let i=7;i>=0;i--)bytes.push(i>3?0:(l>>>(i*8))&255);
  const r=(x,y)=>(x>>>y)|(x<<(32-y));
  for(let o=0;o<bytes.length;o+=64){
    const w=[];for(let i=0;i<16;i++)w[i]=(bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3];
    for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0;}
    let [a,b,cc,d,e,ff,g,h]=H;
    for(let i=0;i<64;i++){const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&ff)^(~e&g))+K[i]+w[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&cc)^(b&cc)))|0;h=g;g=ff;ff=e;e=(d+t1)|0;d=cc;cc=b;b=a;a=(t1+t2)|0;}
    [a,b,cc,d,e,ff,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0);
  }
  return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}
async function digest(value){
  const text=normalize(value);
  if(window.crypto&&crypto.subtle){try{const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("");}catch(e){}}
  return sha256Fallback(text);
}

// El progreso vive solo en memoria: al recargar la página, todo empieza de cero.
let progress={};
try{localStorage.removeItem("grinchLogrosProgress");}catch(e){} // limpia el progreso que quedó guardado de la versión anterior
let currentScreen="intro", currentMission=0, bubbleTimer;
const screenEls={intro:document.querySelector('[data-screen="intro"]'),mission:document.querySelector('[data-screen="mission"]'),final:document.querySelector('[data-screen="final"]'),reveal:document.querySelector('[data-screen="reveal"]')};
function done(i){return Boolean(progress[i]);}
function countDone(){return MISSIONS.filter((_,i)=>done(i)).length;}
function showScreen(name){
  Object.entries(screenEls).forEach(([key,el])=>el.classList.toggle("active",key===name));
  currentScreen=name;screenEls[name].scrollTop=0;updateNav();
  if(name==="mission")renderMission(currentMission);
  moveGrinch();
}
function navPosition(){if(currentScreen==="intro")return 0;if(currentScreen==="mission")return currentMission+1;if(currentScreen==="final")return 7;return 8;}
function updateNav(){
  $("prevBtn").disabled=currentScreen==="intro";
  $("nextBtn").disabled=currentScreen==="reveal"||(currentScreen==="mission"&&!done(currentMission))||(currentScreen==="final");
  $("nextBtn").textContent=currentScreen==="mission"&&currentMission===MISSIONS.length-1?"Desafío final →":"Siguiente →";
  const names=["INTRODUCCIÓN",...MISSIONS.map((_,i)=>`MISIÓN 0${i+1}`),"DESAFÍO FINAL","REVELACIÓN"];
  $("navLabel").textContent=names[navPosition()];
  $("dots").innerHTML=Array.from({length:9},(_,i)=>`<span class="dot ${i===navPosition()?"active":""} ${i>0&&i<=6&&done(i-1)?"done":""}"></span>`).join("");
}
function renderMission(i){
  const m=MISSIONS[i];
  $("missionEyebrow").textContent=`MISIÓN 0${i+1} · ${m.who}`;
  $("missionTitle").textContent=m.title;
  $("missionHint").textContent=m.hint;
  $("missionPhoto").src=m.photo;
  $("missionPhoto").alt=`Ilustración de ${m.who}`;
  $("photoCaption").textContent=m.who;
  $("missionStatus").textContent="";
  $("missionAnswer").value="";
  $("missionForm").classList.toggle("hidden",done(i));
  $("achievement").classList.toggle("hidden",!done(i));
  $("continueBtn").classList.toggle("hidden",!done(i));
  if(done(i))showAchievement(i);
}
function showAchievement(i){
  $("achievementDescription").textContent=MISSIONS[i].description;
  $("pieceLabel").textContent=`PIEZA 0${i+1}`;
  $("pieceValue").textContent=progress[i]||FRAGMENTS[i];
  $("continueBtn").textContent=i===MISSIONS.length-1?"Ir al desafío final →":"Siguiente misión →";
}
async function unlockMission(answer){
  const typed=normalize(answer);
  const mission=MISSIONS[currentMission];
  const accepted=[mission.key,...(mission.acceptedKeys||[])].map(normalize);
  if(accepted.includes(typed)){
    progress[currentMission]=FRAGMENTS[currentMission];
    renderMission(currentMission);updateNav();
    $("missionStatus").textContent="¡Expediente recuperado! El Grinch no lo vio venir.";
    talk("¡Me descubrieron! ¡Esto no se queda así!");
    fleeGrinch();
    $("missionAnswer").blur();
    setTimeout(()=>$("achievement").scrollIntoView({behavior:"smooth",block:"center"}),120);
  }else{
    $("missionStatus").textContent="¡Ja, ja! Esa clave no es correcta. — El Grinch";
    const form=$("missionForm");form.classList.remove("shake");void form.offsetWidth;form.classList.add("shake");
    talk("¡Esa no era! Je, je...");
  }
}
$("missionForm").addEventListener("submit",e=>{e.preventDefault();unlockMission($("missionAnswer").value.trim());});
$("startBtn").addEventListener("click",()=>{currentMission=0;showScreen("mission");});
$("continueBtn").addEventListener("click",()=>{
  if(currentMission<MISSIONS.length-1){currentMission++;showScreen("mission");}
  else{renderTiles();showScreen("final");}
});
$("prevBtn").addEventListener("click",()=>{
  if(currentScreen==="mission"){
    if(currentMission===0)showScreen("intro");
    else{currentMission--;showScreen("mission");}
  }else if(currentScreen==="final"){currentMission=MISSIONS.length-1;showScreen("mission");}
  else if(currentScreen==="reveal")showScreen("final");
});
$("nextBtn").addEventListener("click",()=>{
  if(currentScreen==="mission"&&done(currentMission)){
    if(currentMission<MISSIONS.length-1){currentMission++;showScreen("mission");}
    else{renderTiles();showScreen("final");}
  }
});
$("homeLink").addEventListener("click",e=>{e.preventDefault();showScreen("intro");});
$("finalForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(countDone()!==MISSIONS.length){$("finalStatus").textContent="Todavía faltan misiones por completar.";return;}
  $("finalAnswer").blur();
  if(await digest($("finalAnswer").value)===FINAL_HASH){
    $("finalStatus").textContent="";$("revealLocation").textContent=FINAL_MESSAGE;showScreen("reveal");showMasterClue();setupShare();
    $("roamer").classList.add("gone");talk("¡Noooo! ¡Encontraron el Morralito de Logros!");
  }else{$("finalStatus").textContent="Ese mensaje no es correcto. Junta las seis piezas en el orden de las misiones (ej.: «El … está …»).";talk("Frío, frío...");}
});
// Pista maestra: se carga hasta la revelación. Si aún no existe pista.jpeg, se muestra default.png
const CLUE_URL="assets/pista.jpeg", CLUE_FALLBACK="assets/default.png";
function showMasterClue(){
  const img=$("clueImg"), link=$("clueLink");
  img.onerror=()=>{img.onerror=null;img.src=CLUE_FALLBACK;link.href=CLUE_FALLBACK;};
  img.src=CLUE_URL;link.href=CLUE_URL;
}
const CARD_URL="assets/tarjeta-navidad.png", CARD_NAME="Tarjeta-Navidad-Contabilidad-y-Finanzas.png";
let shareReady=false;
async function setupShare(){
  if(shareReady||!navigator.share||!navigator.canShare)return;
  try{
    const blob=await (await fetch(CARD_URL)).blob();
    const file=new File([blob],CARD_NAME,{type:blob.type||"image/png"});
    if(!navigator.canShare({files:[file]}))return;
    shareReady=true;
    const btn=$("shareCard");btn.classList.remove("hidden");
    btn.addEventListener("click",()=>navigator.share({files:[file],title:"Tarjeta de Navidad",text:"¡Feliz Navidad de parte de Contabilidad y Finanzas!"}).catch(()=>{}));
  }catch(e){}
}
function renderTiles(){
  $("tiles").innerHTML=FRAGMENTS.map((_,i)=>`<div class="tile ${done(i)?"filled":""}">${done(i)?(progress[i]||FRAGMENTS[i]):"?"}</div>`).join("");
}
function moveGrinch(){
  const g=$("roamer");if(g.classList.contains("gone"))g.classList.remove("gone");
  const narrow=window.innerWidth<760;
  const left=narrow?(Math.random()<.5?1+Math.random()*5:82+Math.random()*5):6+Math.random()*78;
  const top=narrow?15+Math.random()*50:18+Math.random()*67;
  g.style.left=left+"%";g.style.top=top+"%";g.classList.toggle("on-right",left>50);
  g.classList.remove("hop");void g.offsetWidth;g.classList.add("hop");
  if(Math.random()>.45)setTimeout(()=>talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]),550);
}
function talk(message){
  const b=$("roamerBubble");b.textContent=message;b.classList.add("show");
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>b.classList.remove("show"),2300);
}
function fleeGrinch(){const g=$("roamer");g.classList.add("gone");setTimeout(()=>g.classList.remove("gone"),1700);}
$("roamer").addEventListener("click",()=>{moveGrinch();talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]);});
$("roamer").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();moveGrinch();talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]);}});
setInterval(()=>{if(!document.hidden&&Math.random()<.5)moveGrinch();},6500);
renderTiles();updateNav();