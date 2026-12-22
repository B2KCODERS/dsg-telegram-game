/* DSG local preview. Never use localStorage as a production wallet or admin database. */
const $ = id => document.getElementById(id);
const tg = window.Telegram?.WebApp;
tg?.ready?.(); tg?.expand?.();

const state = {
  coins: Number(localStorage.getItem("dsg_demo_coins") || 1000),
  announcements: JSON.parse(localStorage.getItem("dsg_demo_announcements") || "[]"),
  lastDaily: localStorage.getItem("dsg_demo_daily") || "",
  player: tg?.initDataUnsafe?.user || {id:"preview-user",first_name:"Demo Player"}
};
const today = new Date().toISOString().slice(0,10);
const name = state.player.first_name || "Player";
$("greeting").textContent = `Hello, ${name}`;
$("playerName").textContent = name;
$("playerId").textContent = state.player.id === "preview-user" ? "Local preview profile" : `Telegram ID: ${state.player.id}`;
$("avatar").textContent = name.slice(0,1).toUpperCase();
function save(){localStorage.setItem("dsg_demo_coins",String(state.coins));localStorage.setItem("dsg_demo_announcements",JSON.stringify(state.announcements));}
function render(){
  $("coinBalance").textContent = state.coins.toLocaleString("en-IN");
  $("dailyStatus").textContent = state.lastDaily===today ? "Today's bonus claimed" : "Available today";
  const list=$("announcementList"); list.innerHTML="";
  if(!state.announcements.length){list.innerHTML='<div class="empty">No announcements yet.</div>';}
  [...state.announcements].reverse().forEach(a=>{
    const card=document.createElement("article");card.className="announcement";
    if(a.photo){const img=document.createElement("img");img.src=a.photo;img.alt=a.title||"Announcement photo";card.appendChild(img);}
    const body=document.createElement("div");body.className="announcement-body";
    const h=document.createElement("h3");h.textContent=a.title||"Announcement";
    const p=document.createElement("p");p.textContent=a.message;
    const t=document.createElement("time");t.textContent=new Date(a.createdAt).toLocaleString();
    body.append(h,p,t);card.appendChild(body);list.appendChild(card);
  });
  $("leaderboardList").innerHTML = `<div class="leader-row"><span class="rank">1</span><span>Champion</span><strong>8,450</strong></div><div class="leader-row"><span class="rank">2</span><span>LuckyStar</span><strong>6,200</strong></div><div class="leader-row"><span class="rank">3</span><span>${escapeHtml(name)}</span><strong>${state.coins.toLocaleString("en-IN")}</strong></div>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("playDice").addEventListener("click",()=>{
  const roll=Math.floor(Math.random()*6)+1;
  $("gameResult").textContent=`You rolled ${roll}. This is a demo result; no real-money stake or prize is involved.`;
});
$("claimDaily").addEventListener("click",()=>{
  if(state.lastDaily===today){$("dailyStatus").textContent="Already claimed today.";return;}
  state.coins+=100;state.lastDaily=today;localStorage.setItem("dsg_demo_daily",today);save();render();
});
$("shareInvite").addEventListener("click",async()=>{
  const link = tg?.initDataUnsafe?.start_param ? `https://t.me/YourBot?start=${encodeURIComponent(tg.initDataUnsafe.start_param)}` : "Create and configure your Telegram bot referral link after deployment.";
  try{if(navigator.share) await navigator.share({title:"Join DSG",text:"Join my DSG game!",url:link});else if(navigator.clipboard) await navigator.clipboard.writeText(link);$("refStatus").textContent="Invite action opened / link copied.";}catch(_){$("refStatus").textContent="Referral link setup is pending.";}
});
$("profileShortcut").addEventListener("click",()=>$("profileSection").scrollIntoView({behavior:"smooth"}));
$("adminUnlock").addEventListener("click",()=>{
  // Demo-only gate. Replace with server-side Telegram admin authorization before deployment.
  if($("adminCode").value==="DSG-DEMO-ONLY"){$("adminControls").hidden=false;$("adminStatus").textContent="Demo controls unlocked on this device.";}
  else $("adminStatus").textContent="Incorrect demo passcode. Preview passcode is in README.";
});
$("adjustCoins").addEventListener("click",()=>{
  const n=Number($("coinAdjustment").value);
  if(!Number.isFinite(n)||!Number.isInteger(n)){ $("adminStatus").textContent="Enter a whole number.";return;}
  state.coins=Math.max(0,state.coins+n);save();render();$("adminStatus").textContent=`Adjusted this local demo balance by ${n}.`;
});
$("publishAnnouncement").addEventListener("click",async()=>{
  const title=$("announcementTitle").value.trim(), message=$("announcementMessage").value.trim(), file=$("announcementPhoto").files[0];
  if(!title&&!message){$("adminStatus").textContent="Add a title or message first.";return;}
  let photo="";
  if(file){
    if(file.size>1_500_000){$("adminStatus").textContent="For this local preview, choose an image under 1.5 MB.";return;}
    photo=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
  }
  state.announcements.push({title,message,photo,createdAt:new Date().toISOString()});save();render();
  $("announcementTitle").value="";$("announcementMessage").value="";$("announcementPhoto").value="";
  $("adminStatus").textContent="Published in this browser preview only. Connect the shared backend to broadcast to all players.";
});
$("clearAnnouncements").addEventListener("click",()=>{
  if(!confirm("Clear all local demo announcements?"))return;
  state.announcements=[];save();render();$("adminStatus").textContent="Local demo announcements cleared.";
});
render();