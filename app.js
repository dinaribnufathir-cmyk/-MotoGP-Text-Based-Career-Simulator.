const state = { points: 0, wins: 0, podiums: 0, reputation: 35, raced: false };
const riders = [
  {name:"Álvaro Carpe",team:"Red Bull KTM Ajo",number:83,flag:"🇪🇸"},
  {name:"David Almansa",team:"Intact GP",number:22,flag:"🇪🇸"},
  {name:"Máximo Quiles",team:"CFMOTO Aspar Team",number:28,flag:"🇪🇸"},
  {name:"Veda Pratama",team:"Honda Team Asia",number:9,flag:"🇮🇩"}
];
const $ = s => document.querySelector(s);
function renderRivals(){ $("#rivalList").innerHTML = riders.map(r=>`<div class="rival"><div class="rival-face">${r.flag}</div><b>${r.name}</b><small>${r.team}</small><strong>#${r.number}</strong></div>`).join(""); }
function renderStandings(){ const all=[{name:"Ciko Garcia",team:"Apex Racing Junior",points:state.points},...riders.map((r,i)=>({name:r.name,team:r.team,points:[25,20,16,13][i]}))].sort((a,b)=>b.points-a.points); $("#standingsBody").innerHTML=all.map((r,i)=>`<tr><td>${i+1}</td><td>${r.name}${r.name==="Ciko Garcia"?" ★":""}</td><td>${r.team}</td><td><b>${r.points}</b></td></tr>`).join(""); }
function renderStats(){ $("#homePoints").textContent=state.points;$("#homeWins").textContent=state.wins;$("#homePodiums").textContent=state.podiums;$("#reputation").textContent=state.reputation;renderStandings(); }
function showPage(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
function runRace(){
 const button=$("#startRace");button.disabled=true;button.textContent="SIMULATION RUNNING...";
 const field=[{name:"Álvaro Carpe",pace:0},{name:"Ciko Garcia",pace:1},{name:"David Almansa",pace:2},{name:"Máximo Quiles",pace:3},{name:"Veda Pratama",pace:4}];
 let lap=0;$("#raceLog").innerHTML="";$("#raceStatus").textContent="FORMATION LAP · GRID CONFIRMED";
 const timer=setInterval(()=>{lap++;field.forEach(r=>r.time=(lap*91.2)+(r.pace*0.19)+(Math.random()*0.45));field.sort((a,b)=>a.time-b.time);$("#raceStatus").textContent=`LAP ${Math.min(lap,18)} / 18 · GREEN FLAG`;$("#liveTiming").innerHTML=field.map((r,i)=>`<div class="timing-row ${r.name==="Ciko Garcia"?"you":""}"><b>${i+1}</b><span>${r.name}</span><span>${(r.time%91.2).toFixed(3)}</span><b>${i===0?"LEADER":`+${(r.time-field[0].time).toFixed(3)}`}</b></div>`).join("");$("#raceLog").innerHTML+=`Lap ${lap}: ${field[0].name} leads the group. Ciko Garcia is P${field.findIndex(r=>r.name==="Ciko Garcia")+1}.<br>`;$("#raceLog").scrollTop=$("#raceLog").scrollHeight;
 if(lap>=18){clearInterval(timer);const pos=field.findIndex(r=>r.name==="Ciko Garcia")+1;const pts=[25,20,16,13,11][pos-1]||0;state.points+=pts;if(pos===1)state.wins++;if(pos<=3)state.podiums++;state.reputation=Math.min(99,state.reputation+(pos<=5?4:2));renderStats();$("#raceStatus").textContent=`RACE FINISHED · CIKO P${pos} · +${pts} POINTS`;$("#raceLog").innerHTML+=`<b>Chequered flag! Ciko finished P${pos} and scored ${pts} points.</b>`;button.disabled=false;button.textContent="↻ RUN ANOTHER SIMULATION";state.raced=true;}
 },350);
}
$("#startRace").addEventListener("click",runRace);
$("#saveGame").addEventListener("click",()=>{localStorage.setItem("kom-career-v01",JSON.stringify(state));$("#saveMessage").textContent="Career berhasil disimpan di perangkat ini.";});
$("#resetGame").addEventListener("click",()=>{if(confirm("Reset seluruh progres prototipe?")){Object.assign(state,{points:0,wins:0,podiums:0,reputation:35,raced:false});localStorage.removeItem("kom-career-v01");renderStats();$("#saveMessage").textContent="Progres prototype direset.";$("#raceStatus").textContent="Belum ada balapan berlangsung.";}});
try{const saved=JSON.parse(localStorage.getItem("kom-career-v01"));if(saved)Object.assign(state,saved);}catch(e){}
renderRivals();renderStats();
