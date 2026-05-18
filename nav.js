/* ══════════════════════════════════════
   HEALORA v3 – Global Utilities & Nav
   nav.js  (loaded on every page)
   ══════════════════════════════════════ */

// ── Auth guard ─────────────────────────────────────────────────────────
(function(){
  const p=location.pathname.split('/').pop();
  if(!['login.html','signup.html'].includes(p) && localStorage.getItem('healora_logged_in')!=='true')
    location.href='login.html';
})();

// ── Storage helpers ────────────────────────────────────────────────────
function save(k,v){ localStorage.setItem(k,JSON.stringify(v)); }
function load(k,d){ try{ const x=localStorage.getItem(k); return x?JSON.parse(x):d; }catch{ return d; } }

// ── Theme ──────────────────────────────────────────────────────────────
function applyTheme(){
  if(load('healora_theme','') === 'dark'){
    document.documentElement.classList.add('dark-mode');
    document.querySelectorAll('.themeToggleInput').forEach(b=>{ if(b) b.checked=true; });
    document.querySelectorAll('#themeBtn').forEach(b=>{ if(b) b.textContent='☀️'; });
  }
}
function toggleDark(val){
  const on = val!==undefined ? val : !document.documentElement.classList.contains('dark-mode');
  document.documentElement.classList.toggle('dark-mode',on);
  save('healora_theme',on?'dark':'light');
  document.querySelectorAll('.themeToggleInput').forEach(b=>{ if(b) b.checked=on; });
  document.querySelectorAll('#themeBtn').forEach(b=>{ if(b) b.textContent=on?'☀️':'🌙'; });
}

// ── Toast ──────────────────────────────────────────────────────────────
let _tt;
function showToast(msg,duration=3500){
  let t=document.getElementById('healToast');
  if(!t){ t=document.createElement('div'); t.id='healToast'; t.className='healora-toast';
    t.innerHTML='<span class="toast-emoji">🌿</span><span class="toast-msg"></span>';
    document.body.appendChild(t); }
  t.querySelector('.toast-msg').textContent=msg;
  t.classList.add('show'); clearTimeout(_tt);
  _tt=setTimeout(()=>t.classList.remove('show'),duration);
}

// ── Notifications ──────────────────────────────────────────────────────
function sendNotif(title,body){
  if(Notification.permission==='granted') new Notification(title,{body,icon:'favicon.svg'});
}
function requestNotif(){
  if(!('Notification' in window)){ showToast('⚠️ Notifications not supported'); return; }
  Notification.requestPermission().then(p=>{
    if(p==='granted'){ sendNotif('Healora 🌿','Notifications enabled! Stay healthy 💚'); showToast('🔔 Notifications enabled!'); }
    else showToast('❌ Permission denied — enable in browser settings');
  });
}

// ── Wellness reminders ─────────────────────────────────────────────────
let _remTimers=[];
function startReminders(){
  _remTimers.forEach(clearInterval);
  const rems=[
    {ms:90*60*1000,  msg:'💧 Time to drink a glass of water! Stay hydrated 🌿'},
    {ms:3*60*60*1000,msg:'🏃 Time to move! Get some exercise in today.'},
    {ms:4*60*60*1000,msg:'🧴 Don\'t forget your skincare routine!'},
    {ms:2*60*60*1000,msg:'👟 How are your steps going today?'},
    {ms:6*60*60*1000,msg:'😴 Aim for 7–8 hours of sleep tonight.'},
  ];
  _remTimers=rems.map(r=>setInterval(()=>{ showToast(r.msg,5000); sendNotif('Healora 🌿',r.msg); },r.ms));
}

// ── Quotes ─────────────────────────────────────────────────────────────
const FALLBACK_QUOTES=[
  {q:"Take care of your body. It's the only place you have to live.",a:"Jim Rohn"},
  {q:"Health is not about the weight you lose, but about the life you gain.",a:"Unknown"},
  {q:"Your skin is your story. Nourish it.",a:"Healora"},
  {q:"Wellness is the complete integration of body, mind and spirit.",a:"Greg Anderson"},
  {q:"To keep the body in good health is a duty, otherwise we shall not be able to keep our mind strong.",a:"Buddha"},
  {q:"You can't pour from an empty cup. Take care of yourself first.",a:"Unknown"},
  {q:"Glowing skin is a result of proper hydration, nutrition and happiness.",a:"Healora"},
  {q:"Small daily improvements are the key to staggering long-term results.",a:"Robin Sharma"},
  {q:"The greatest wealth is health.",a:"Virgil"},
  {q:"An investment in knowledge pays the best interest — especially when it's about your own wellness.",a:"Healora"},
];
async function fetchQuote(textId,authId){
  textId=textId||'quoteText'; authId=authId||'quoteAuthor';
  const te=document.getElementById(textId); if(!te) return;
  te.textContent='…';
  try{
    const r=await fetch('https://api.quotable.io/random?tags=inspirational,health,wellness&maxLength=180');
    const d=await r.json();
    te.textContent=d.content;
    const ae=document.getElementById(authId); if(ae) ae.textContent='— '+d.author;
  }catch{
    const f=FALLBACK_QUOTES[Math.floor(Math.random()*FALLBACK_QUOTES.length)];
    te.textContent=f.q;
    const ae=document.getElementById(authId); if(ae) ae.textContent='— '+f.a;
  }
}

// ── Glow score ─────────────────────────────────────────────────────────
function calcGlowScore(h){ h=h||{}; let s=0;
  if((h.water||0)>=8)s+=25; if((h.sleep||0)>=7)s+=25;
  if((h.exercise||0)>=20)s+=25; if((h.steps||0)>=6000)s+=25; return s; }

// ── Streak ─────────────────────────────────────────────────────────────
function getStreak(){ return load('healora_streak',{count:0}).count; }
function updateStreak(){
  const TODAY=new Date().toISOString().slice(0,10);
  let s=load('healora_streak',{count:0,lastDate:''});
  const h=load('healora_habits_'+TODAY,{water:0,sleep:0,exercise:0,steps:0});
  if(calcGlowScore(h)>=50 && s.lastDate!==TODAY){
    const yest=new Date(); yest.setDate(yest.getDate()-1);
    s.count=s.lastDate===yest.toISOString().slice(0,10)?s.count+1:1;
    s.lastDate=TODAY; save('healora_streak',s);
    if([3,7,14,21,30].includes(s.count)){ showToast('🔥 '+s.count+'-Day Streak! Incredible!',5000); sendNotif('🔥 Streak!',s.count+'-Day streak achieved!'); }
  }
  return s.count;
}

// ── Settings drawer ────────────────────────────────────────────────────
function buildSettingsDrawer(){
  if(document.getElementById('settingsPanel')) return;
  const p=load('healora_profile',{});
  const div=document.createElement('div'); div.id='settingsPanel';
  div.innerHTML=`
<div id="sOverlay" onclick="closeSettings()" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:1999;backdrop-filter:blur(4px)"></div>
<div id="sDrawer" style="display:none;position:fixed;right:0;top:0;bottom:0;width:310px;background:var(--cream);z-index:2000;box-shadow:-8px 0 48px rgba(0,0,0,0.18);overflow-y:auto;transition:all .3s">
  <div style="background:linear-gradient(135deg,var(--green-deep),var(--green-mid));padding:1.5rem;color:#fff">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div>
        <div style="font-family:'Playfair Display',serif;font-size:1.2rem;font-weight:700">⚙️ Settings</div>
        <div style="font-size:0.8rem;opacity:0.8;margin-top:0.2rem" id="sdUserLine">${p.name||'My Account'}</div>
      </div>
      <button onclick="closeSettings()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:1rem">✕</button>
    </div>
  </div>
  <div style="padding:1.25rem">

    <div class="sd-section">
      <div class="sd-label">🌙 Appearance</div>
      <div class="sd-row">
        <span>Dark Mode</span>
        <label class="toggle-switch"><input type="checkbox" class="themeToggleInput" onchange="toggleDark(this.checked)"><span class="toggle-slider"></span></label>
      </div>
    </div>

    <div class="sd-section">
      <div class="sd-label">🔔 Notifications</div>
      <div class="sd-row">
        <span>Browser notifications</span>
        <button onclick="requestNotif()" class="sd-mini-btn">Enable</button>
      </div>
      <div class="sd-row">
        <span>Wellness reminders</span>
        <label class="toggle-switch"><input type="checkbox" id="remToggle" checked onchange="if(this.checked)startReminders();else _remTimers.forEach(clearInterval)"><span class="toggle-slider"></span></label>
      </div>
    </div>

    <div class="sd-section">
      <div class="sd-label">👤 Account</div>
      <div style="font-size:0.83rem;color:var(--text-mid);line-height:1.7">
        <div><strong>Name:</strong> ${p.name||'—'}</div>
        <div><strong>Email:</strong> ${p.email||'—'}</div>
        <div><strong>Age:</strong> ${p.age||'—'}</div>
      </div>
      <a href="profile.html" class="btn-healora d-block text-center mt-2" style="font-size:0.83rem;padding:0.5rem;text-decoration:none">View Profile</a>
      <button onclick="logout()" class="btn-healora-outline w-100 mt-2" style="font-size:0.83rem;padding:0.5rem">Sign Out</button>
    </div>

    <div class="sd-section">
      <div class="sd-label">ℹ️ About Healora</div>
      <div style="font-size:0.8rem;color:var(--text-mid);line-height:1.7">
        <strong style="color:var(--green-deep)">Healora v3.0 ✨</strong><br>
        A personalised wellness, skincare, fitness and self-care tracking platform.<br><br>
        Built with HTML, CSS, Bootstrap & JavaScript.<br>
        All data stored locally — your privacy is fully protected. 🔒
      </div>
    </div>

    <div class="sd-section">
      <div class="sd-label">🗑️ Data</div>
      <button onclick="clearAllData()" style="width:100%;padding:0.5rem;font-size:0.82rem;background:none;border:1.5px solid #ef5350;color:#ef5350;border-radius:8px;cursor:pointer">Clear All My Data</button>
    </div>

  </div>
</div>`;
  document.body.appendChild(div);
  if(load('healora_theme','') === 'dark'){
    div.querySelectorAll('.themeToggleInput').forEach(b=>{ if(b) b.checked=true; });
  }
}

function openSettings(){ buildSettingsDrawer(); document.getElementById('sOverlay').style.display='block'; document.getElementById('sDrawer').style.display='block'; }
function closeSettings(){ const o=document.getElementById('sOverlay'); const d=document.getElementById('sDrawer'); if(o)o.style.display='none'; if(d)d.style.display='none'; }
function logout(){ localStorage.removeItem('healora_logged_in'); location.href='login.html'; }
function clearAllData(){
  if(!confirm('⚠️ Permanently delete ALL Healora data?')) return;
  const keep=['healora_users','healora_logged_in','healora_current_user'];
  Object.keys(localStorage).filter(k=>k.startsWith('healora_')&&!keep.includes(k)).forEach(k=>localStorage.removeItem(k));
  showToast('🗑️ All data cleared'); setTimeout(()=>location.href='index.html',1500);
}

// ── Profile avatar in navbar ───────────────────────────────────────────
function buildNavAvatar(){
  const el=document.getElementById('navAvatarImg'); if(!el) return;
  const av=localStorage.getItem('healora_avatar');
  if(av) el.src=av;
  else { const p=load('healora_profile',{}); el.alt=p.name||'Me'; }
}

// ── Floating Chatbot Widget ────────────────────────────────────────────
const CHAT_KB = [
  {keys:['skincare','skin care','glowing skin','skin tip','glow skin','skin routine'],res:`🌸 <strong>Skincare Tips:</strong><br>• Cleanse twice daily<br>• Vitamin C serum every morning<br>• SPF 30+ sunscreen — non-negotiable!<br>• Moisturise based on your skin type<br>• Exfoliate gently 2×/week<br>Consistency for 28 days = visible results! ✨`},
  {keys:['water','hydration','drink','glasses','dehydrated'],res:`💧 <strong>Hydration Tips:</strong><br>• Drink 8–10 glasses (2–2.5L) daily<br>• Start morning with warm lemon water<br>• Drink before you feel thirsty<br>• Herbal teas count too!<br>Hydration = plumper skin + better focus 🌿`},
  {keys:['exercise','workout','fitness','steps','walk','cardio'],res:`🏃 <strong>Exercise Tips:</strong><br>• 150 min moderate cardio/week (WHO)<br>• Beginners: 20-min brisk walks daily<br>• 6,000–10,000 steps daily is great<br>• Exercise = more oxygen to skin = glow!<br>Even 20 min daily makes a huge difference 💪`},
  {keys:['sleep','rest','insomnia','tired','fatigue'],res:`😴 <strong>Sleep Tips:</strong><br>• Aim for 7–9 hours nightly<br>• Consistent sleep/wake time daily<br>• No screens 1 hour before bed<br>• Cool (18–20°C), dark and quiet room<br>Skin repairs itself during deep sleep 🌙`},
  {keys:['stress','anxiety','relax','calm','meditation'],res:`🧘 <strong>Stress Relief:</strong><br>• 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s<br>• 10 min meditation daily<br>• Journal your thoughts<br>• 20 min in nature lowers cortisol<br>Try the Breathing tab in Wellness! 🌿`},
  {keys:['acne','pimple','breakout','spots','blemish'],res:`🔴 <strong>Acne Help:</strong><br>• Never pop pimples — causes scarring<br>• Salicylic acid cleanser daily<br>• Benzoyl peroxide (2.5%) spot treatment<br>• Change pillowcase every 2–3 days<br>• Reduce sugar and dairy intake 🌱`},
  {keys:['oily','sebum','shiny','pores'],res:`💧 <strong>Oily Skin:</strong><br>• Gel cleanser with salicylic acid<br>• Niacinamide serum (10%) — best for oil<br>• Oil-free moisturiser (yes, still moisturise!)<br>• Clay mask 1–2×/week<br>Skipping moisturiser makes it worse! 🌿`},
  {keys:['diet','food','eat','nutrition','meal'],res:`🥗 <strong>Skin Nutrition:</strong><br>• Omega-3s (salmon, walnuts) — anti-inflammatory<br>• Vitamin C (citrus) — boosts collagen<br>• Antioxidants (berries, green tea)<br>• Limit sugar and processed food<br>You are what you eat! 🌈`},
  {keys:['glow score','glow','score','points'],res:`✨ <strong>Glow Score:</strong><br>Calculated from 4 daily habits:<br>• 💧 Water ≥ 8 glasses → +25pts<br>• 😴 Sleep ≥ 7 hours → +25pts<br>• 🏃 Exercise ≥ 20 min → +25pts<br>• 👟 Steps ≥ 6,000 → +25pts<br>Score 100 = Perfect Glow Day! 🌟`},
  {keys:['hello','hi','hey','good morning','namaste'],res:`👋 <strong>Hello! I'm your Healora Assistant.</strong><br><br>I can help with:<br>🌸 Skincare · 💧 Hydration · 🏃 Exercise<br>😴 Sleep · 🥗 Nutrition · 🧘 Stress relief<br><br>What would you like to know? 🌿`},
];

function chatFind(msg){
  const l=msg.toLowerCase().trim();
  for(const item of CHAT_KB){ if(item.keys.some(k=>l.includes(k))) return item.res; }
  return `🤔 Try asking about: <strong>skincare</strong>, <strong>hydration</strong>, <strong>sleep</strong>, <strong>exercise</strong>, <strong>nutrition</strong>, or <strong>stress relief</strong>!<br><br>For full AI responses, <a href="chatbot.html" style="color:var(--green-mid);font-weight:600">open the full chat →</a> 🌿`;
}

function buildChatWidget(){
  if(document.getElementById('hChatWidget')) return;
  const isChatPage = location.pathname.split('/').pop()==='chatbot.html';
  const style=document.createElement('style');
  style.textContent=`
    #hChatFab{position:fixed;bottom:1.5rem;right:1.5rem;width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#1a4731,#4caf7d);border:none;cursor:pointer;box-shadow:0 4px 20px rgba(76,175,125,.45);display:flex;align-items:center;justify-content:center;font-size:1.5rem;z-index:1500;transition:transform .25s,box-shadow .25s;}
    #hChatFab:hover{transform:scale(1.1);box-shadow:0 6px 28px rgba(76,175,125,.6);}
    #hChatFab .fab-badge{position:absolute;top:-2px;right:-2px;width:16px;height:16px;background:#ef5350;border-radius:50%;border:2px solid #fff;display:none;}
    #hChatFab.has-notif .fab-badge{display:block;}
    #hChatPanel{position:fixed;bottom:5.2rem;right:1.5rem;width:340px;max-height:480px;background:var(--cream,#f8faf7);border:1.5px solid #c8e6c9;border-radius:18px;box-shadow:0 8px 40px rgba(0,0,0,.18);display:flex;flex-direction:column;z-index:1500;overflow:hidden;transform:scale(.92) translateY(20px);opacity:0;pointer-events:none;transition:transform .25s cubic-bezier(.34,1.56,.64,1),opacity .2s;}
    #hChatPanel.open{transform:scale(1) translateY(0);opacity:1;pointer-events:all;}
    #hChatHead{background:linear-gradient(135deg,#1a4731,#4caf7d);padding:.85rem 1rem;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;}
    #hChatHead .hc-title{color:#fff;font-weight:700;font-size:.92rem;font-family:'Playfair Display',serif;}
    #hChatHead .hc-sub{color:rgba(255,255,255,.75);font-size:.72rem;}
    #hChatHead button{background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:.85rem;display:flex;align-items:center;justify-content:center;}
    #hChatHead button:hover{background:rgba(255,255,255,.35);}
    #hChatMsgs{flex:1;overflow-y:auto;padding:.85rem;display:flex;flex-direction:column;gap:.6rem;}
    #hChatMsgs::-webkit-scrollbar{width:4px;}#hChatMsgs::-webkit-scrollbar-thumb{background:#c8e6c9;border-radius:2px;}
    .hc-msg{display:flex;gap:.5rem;max-width:92%;animation:hcFade .2s ease;}
    .hc-msg.user{align-self:flex-end;flex-direction:row-reverse;}
    .hc-bubble{padding:.55rem .85rem;border-radius:14px;font-size:.83rem;line-height:1.5;word-wrap:break-word;}
    .hc-msg.bot .hc-bubble{background:#e8f5e9;color:#1a2e1a;border-bottom-left-radius:3px;}
    .hc-msg.user .hc-bubble{background:#2d7a4f;color:#fff;border-bottom-right-radius:3px;}
    .hc-av{width:28px;height:28px;border-radius:50%;background:#e8f5e9;display:flex;align-items:center;justify-content:center;font-size:.85rem;flex-shrink:0;}
    .hc-msg.user .hc-av{background:#c8e6c9;}
    #hChatQuick{padding:.5rem .85rem;display:flex;gap:.4rem;flex-wrap:wrap;flex-shrink:0;border-top:1px solid #e8f5e9;}
    .hc-qbtn{background:#e8f5e9;border:1px solid #c8e6c9;color:#2d7a4f;border-radius:50px;padding:.22rem .65rem;font-size:.74rem;cursor:pointer;font-weight:600;white-space:nowrap;transition:.15s;}
    .hc-qbtn:hover{background:#4caf7d;color:#fff;border-color:#4caf7d;}
    #hChatInputRow{padding:.6rem .85rem;display:flex;gap:.5rem;border-top:1px solid #e8f5e9;flex-shrink:0;}
    #hChatInput{flex:1;border:1.5px solid #c8e6c9;border-radius:50px;padding:.45rem .9rem;font-size:.83rem;outline:none;background:#fff;color:#1a2e1a;font-family:inherit;}
    #hChatInput:focus{border-color:#4caf7d;}
    #hChatSend{width:36px;height:36px;border-radius:50%;background:#2d7a4f;border:none;color:#fff;font-size:.95rem;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:.2s;}
    #hChatSend:hover{background:#4caf7d;transform:scale(1.08);}
    .hc-typing span{display:inline-block;width:6px;height:6px;background:#4caf7d;border-radius:50%;margin:0 1.5px;animation:hcBounce 1.2s infinite;}
    .hc-typing span:nth-child(2){animation-delay:.2s;}.hc-typing span:nth-child(3){animation-delay:.4s;}
    @keyframes hcBounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
    @keyframes hcFade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    #hChatFab .fab-tooltip{position:absolute;right:68px;top:50%;transform:translateY(-50%);background:#1a4731;color:#fff;font-size:.76rem;font-weight:600;white-space:nowrap;padding:.3rem .7rem;border-radius:50px;pointer-events:none;opacity:0;transition:opacity .2s;}
    #hChatFab:hover .fab-tooltip{opacity:1;}
    @media(max-width:400px){#hChatPanel{width:calc(100vw - 2rem);right:1rem;}}
  `;
  document.head.appendChild(style);

  const wrap=document.createElement('div'); wrap.id='hChatWidget';
  wrap.innerHTML=`
    <button id="hChatFab" onclick="toggleChatWidget()" title="Chat with Healora">
      <span id="hChatFabIcon">🤖</span>
      <div class="fab-badge"></div>
      <span class="fab-tooltip">Ask Healora</span>
    </button>
    <div id="hChatPanel">
      <div id="hChatHead">
        <div><div class="hc-title">🌿 Healora Assistant</div><div class="hc-sub" id="hcSub">Your wellness AI</div></div>
        <div style="display:flex;gap:.4rem">
          <button onclick="location.href='chatbot.html'" title="Open full chat">⛶</button>
          <button onclick="toggleChatWidget()" title="Close">✕</button>
        </div>
      </div>
      <div id="hChatMsgs"></div>
      <div id="hChatQuick">
        <button class="hc-qbtn" onclick="hcSendQ('Skincare tips')">🌸 Skin</button>
        <button class="hc-qbtn" onclick="hcSendQ('How much water daily?')">💧 Water</button>
        <button class="hc-qbtn" onclick="hcSendQ('Improve sleep quality')">😴 Sleep</button>
        <button class="hc-qbtn" onclick="hcSendQ('Stress relief tips')">🧘 Stress</button>
        <button class="hc-qbtn" onclick="hcSendQ('Acne help')">🔴 Acne</button>
        <button class="hc-qbtn" onclick="hcSendQ('Glow score')">✨ Glow</button>
      </div>
      <div id="hChatInputRow">
        <input id="hChatInput" type="text" placeholder="Ask a wellness question…" maxlength="300" onkeypress="if(event.key==='Enter')hcSend()">
        <button id="hChatSend" onclick="hcSend()">➤</button>
      </div>
    </div>`;
  document.body.appendChild(wrap);

  // Greet after short delay
  setTimeout(()=>{
    const p=load('healora_profile',{});
    const name=p.name?p.name.split(' ')[0]:'there';
    hcAppend(`Hey <strong>${name}</strong>! 👋 Ask me anything about wellness, skincare, sleep, or nutrition. 🌿`,'bot');
    document.getElementById('hChatFab').classList.add('has-notif');
  }, 1800);
}

let _hcOpen=false;
function toggleChatWidget(){
  const panel=document.getElementById('hChatPanel');
  const fab=document.getElementById('hChatFab');
  const icon=document.getElementById('hChatFabIcon');
  if(!panel) return;
  _hcOpen=!_hcOpen;
  panel.classList.toggle('open',_hcOpen);
  icon.textContent=_hcOpen?'✕':'🤖';
  fab.classList.remove('has-notif');
  if(_hcOpen){ setTimeout(()=>{ const m=document.getElementById('hChatMsgs'); if(m) m.scrollTop=m.scrollHeight; document.getElementById('hChatInput')?.focus(); },260); }
}

function hcAppend(html,sender){
  const msgs=document.getElementById('hChatMsgs'); if(!msgs) return;
  const d=document.createElement('div'); d.className='hc-msg '+sender;
  const av=sender==='user'?(localStorage.getItem('healora_avatar')?`<img src="${localStorage.getItem('healora_avatar')}" style="width:28px;height:28px;border-radius:50%;object-fit:cover">`:'👤'):'🌿';
  d.innerHTML=`<div class="hc-av">${av}</div><div class="hc-bubble">${html}</div>`;
  msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight;
}

function hcShowTyping(){
  const msgs=document.getElementById('hChatMsgs'); if(!msgs) return;
  const d=document.createElement('div'); d.className='hc-msg bot'; d.id='hcTyping';
  d.innerHTML=`<div class="hc-av">🌿</div><div class="hc-bubble"><div class="hc-typing"><span></span><span></span><span></span></div></div>`;
  msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight;
}

async function hcSend(){
  const inp=document.getElementById('hChatInput'); if(!inp) return;
  const msg=inp.value.trim(); if(!msg) return;
  inp.value='';
  hcAppend(msg,'user');
  hcShowTyping();
  const apiKey=localStorage.getItem('healora_gemini_key');
  let reply=null;
  if(apiKey){
    const MODELS=['gemini-2.0-flash','gemini-2.0-flash-lite','gemini-1.5-flash-latest','gemini-1.5-flash'];
    for(const model of MODELS){
      try{
        const url=`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const body={
          system_instruction:{parts:[{text:'You are Healora, a friendly wellness AI. Answer concisely (under 120 words), use bullet points, add emojis.'}]},
          contents:[{role:'user',parts:[{text:msg}]}],
          generationConfig:{maxOutputTokens:250,temperature:0.7}
        };
        const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        if(!r.ok){ const e=await r.json(); if(r.status===400||r.status===403) break; continue; }
        const data=await r.json();
        const raw=data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if(raw){ reply=raw.replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*(.*?)\*/g,'<em>$1</em>').replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>'); break; }
      }catch(e){ console.warn('Gemini widget error',e); }
    }
  }
  if(!reply){ await new Promise(r=>setTimeout(r,500+Math.random()*400)); reply=chatFind(msg); }
  const t=document.getElementById('hcTyping'); if(t) t.remove();
  hcAppend(reply,'bot');
}

function hcSendQ(msg){ const inp=document.getElementById('hChatInput'); if(inp){inp.value=msg;} hcSend(); }

// ── Init ───────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  applyTheme();
  startReminders();
  buildNavAvatar();
  // Active nav highlight
  const cp=location.pathname.split('/').pop();
  document.querySelectorAll('.nav-link').forEach(l=>{ if(l.getAttribute('href')===cp) l.classList.add('active'); });
  // Bind logout & settings globally
  document.querySelectorAll('#logoutBtn').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();logout();}));
  document.querySelectorAll('#settingsBtn').forEach(b=>b.addEventListener('click',openSettings));
  // Build floating chat widget (skip on chatbot.html itself)
  const page=location.pathname.split('/').pop();
  if(page!=='login.html' && page!=='signup.html') buildChatWidget();
});