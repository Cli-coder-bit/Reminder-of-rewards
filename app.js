const STORAGE_KEY = "brawl-bot-v01";
const state = loadState();
const $ = (id) => document.getElementById(id);
const today = dateKey(new Date());

function dateKey(date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0")}
function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{claimed:[],reminders:false,playerTag:""}}catch{return{claimed:[],reminders:false,playerTag:""}}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function formatDate(key){const [y,m,d]=key.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"})}
function hasClaimed(key=today){return state.claimed.includes(key)}
function streak(){let count=0;const cursor=new Date();while(state.claimed.includes(dateKey(cursor))){count++;cursor.setDate(cursor.getDate()-1)}return count}
function render(){
  const claimed=hasClaimed();
  if(document.activeElement!==$("player-tag")) $("player-tag").value=state.playerTag||"";
  $("tag-status").textContent=state.playerTag?`ID salvato: ${state.playerTag}`:"Non inserire password o codici di accesso.";
  $("today-label").textContent=new Date().toLocaleDateString("it-IT",{day:"2-digit",month:"short"}).toUpperCase();
  $("reward-status").textContent=claimed?"Premio segnato! 🎉":"Premio da ritirare?";
  $("reward-hint").textContent=claimed?"Ottimo! Hai segnato la ricompensa di oggi.":"Quando hai ritirato il premio nel gioco, segnalo qui.";
  $("claim-btn").textContent=claimed?"✓ Premio già segnato":"✓ Ho ritirato il premio";
  $("claim-btn").classList.toggle("done",claimed);$("claim-btn").disabled=claimed;
  $("streak").textContent=streak();$("total").textContent=state.claimed.length;
  const list=$("history-list");list.innerHTML="";
  const recent=[...state.claimed].sort().reverse().slice(0,7);
  if(!recent.length){list.innerHTML='<li class="empty">Ancora nessun premio segnato.</li>';return}
  for(const key of recent){const li=document.createElement("li");const date=document.createElement("span");const status=document.createElement("span");date.textContent=formatDate(key);status.textContent="✓ Riscattato";status.className="ok";li.append(date,status);list.append(li)}
}
$("save-tag-btn").addEventListener("click",()=>{
  const field=$("player-tag");
  const tag=field.value.trim().replace(/^#/,"").toUpperCase();
  if(!tag){$("tag-status").textContent="Inserisci il tuo ID giocatore.";return}
  if(!/^[A-Z0-9]{3,15}$/.test(tag)){$("tag-status").textContent="Controlla l'ID: usa da 3 a 15 lettere o numeri.";return}
  state.playerTag="#"+tag;save();render();
});
$("player-tag").addEventListener("keydown",(event)=>{if(event.key==="Enter")$("save-tag-btn").click()});
$("claim-btn").addEventListener("click",()=>{if(!hasClaimed()){state.claimed.push(today);save();render()}});
$("reset-btn").addEventListener("click",()=>{if(confirm("Vuoi davvero azzerare tutti i premi salvati su questo dispositivo?")){state.claimed=[];save();render()}});
$("notify-btn").addEventListener("click",async()=>{
  const status=$("notify-status");
  if(!("Notification" in window)){status.textContent="Questo browser non supporta le notifiche.";return}
  try{const permission=await Notification.requestPermission();if(permission==="granted"){state.reminders=true;save();status.textContent="Notifiche autorizzate su questo dispositivo!";new Notification("Brawl Bot",{body:"Promemoria attivato. Ricordati di controllare Brawl Stars!"})}else{status.textContent="Permesso notifiche non concesso."}}catch{status.textContent="Non è stato possibile attivare le notifiche."}
});
if(state.reminders&&"Notification" in window&&Notification.permission==="granted")$("notify-status").textContent="Notifiche autorizzate su questo dispositivo.";
if("serviceWorker" in navigator&&location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
render();