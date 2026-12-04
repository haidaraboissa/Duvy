// المظهر والإضافات: القلب النابض، الإطار الروماني، أيقونات مرسومة، تاريخ الارتباط
Object.assign(T.ar, {anniv:"تاريخ ارتباطكم",yt_key:"مفتاح بحث يوتيوب (مرة وحدة لكما)",yt_need:"لتشتغل ميزة البحث لازم تحطوا مفتاح يوتيوب بالإعدادات مرة وحدة",bad_date:"التاريخ غير صحيح",bad_key:"المفتاح غير صالح أو خلصت حصة اليوم",link_alt:"أو الصق رابط",song_find:"اسم الأغنية أو المغني",
  photo_add:"صورة شفافة",opacity:"شفافية الصورة",kiss:"💋 بوسة",kiss_hint:"بوس الشاشة أو المسها لتطبع البوسة",fog:"مراية بخار",lip_photo:"بصمة من صورة"});
Object.assign(T.en, {anniv:"Your relationship date",yt_key:"YouTube search key (once for both)",yt_need:"Add a YouTube key in settings once to enable search",bad_date:"Invalid date",bad_key:"Invalid key or today's quota is used up",link_alt:"Or paste a link",song_find:"Song or singer",
  photo_add:"Faded photo",opacity:"Photo opacity",kiss:"💋 Kiss",kiss_hint:"Kiss or touch the screen to leave a print",fog:"Foggy mirror",lip_photo:"Print from photo"});

// رسم أصلي: شخص يهمس بأذن الآخر، حسب جنس المستخدم
// رأس جانبي ينظر إلى اليسار
function head(x, y, female){
  const hair = female ? "#7b2d8e" : "#2f3e75";
  const long = female ? `<path d="M2 -12C17 -10 15 8 17 19Q10 22 4 17L6 2Z" fill="${hair}"/>` : "";
  return `<g transform="translate(${x} ${y})">${long}
    <path d="M0 -12C8 -12 12 -6 12 1C12 8 7 12 1 12C-5 12 -10 9 -10 4L-13 2L-10 -2C-10 -8 -6 -12 0 -12Z" fill="#ffd2b3" stroke="#c9805f" stroke-width=".8"/>
    <path d="M-9 -6C-7 -15 12 -17 13 -1C13 4 11 7 9 8C9 1 7 -5 1 -6C-3 -6 -6 -5 -9 -6Z" fill="${hair}"/>
    <path d="M-7 -1q2 1.5 4 0" stroke="#3b2130" stroke-width="1.1" fill="none"/><path d="M-9 6q2 1.500 4 0" stroke="#d81b60" stroke-width="1.6" fill="none"/></g>`;
}
function whisper(){
  const female = me && me.gender==="female";
  // المستمع على اليسار تظهر أذنه، والهامس خلفه فمه عند الأذن ويده حول فمه
  return `<svg viewBox="0 0 54 38" width="46" height="32" aria-label="🎤">${head(15, 18, !female)}
    ${head(39, 21, female)}
    <ellipse cx="20" cy="20" rx="2.8" ry="4" fill="#f6b496" stroke="#b86b4c" stroke-width=".9"/>
    <path d="M32 33C27 33 24 29 25 21Q29 20 29 25Q31 28 35 29Z" fill="#ffc29d" stroke="#c9805f" stroke-width=".8"/></svg>`;
}
// سهم رأسه قلب موف يشير إلى خريطة
const MAP_ICON = `<svg viewBox="0 0 48 48" width="48" height="48"><path d="M4 28l12-5 16 5 12-5v17l-12 5-16-5-12 5z" fill="#fff"/>
  <path d="M16 23v17M32 28v17" stroke="#9ccc65" stroke-width="1.5"/><path d="M7 37q10-9 17-2t17-3" stroke="#64b5f6" stroke-width="2" fill="none"/>
  <path d="M24 3v18" stroke="#7b1fa2" stroke-width="4" stroke-linecap="round"/>
  <path d="M24 36C12 28 13 19 18.5 18c3-.5 5 1 5.500 3c.5-2 2.5-3.500 5.500-3C35 19 36 28 24 36z" fill="#8e24aa" stroke="#fff" stroke-width="1.5"/></svg>`;

// ===== اسم الشريك داخل قلب ينبض حين يكون متصلاً =====
let partnerOnline = false;
function heartHeader(){
  const h = document.querySelector("header");
  h.className = "love";
  h.innerHTML = `<div id="heart"><svg viewBox="0 0 200 170"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6a95"/><stop offset="1" stop-color="#a44cf0"/></linearGradient></defs>
    <path d="M100 162C30 115 6 82 12 48C18 14 52 4 76 16C88 22 96 32 100 42C104 32 112 22 124 16C148 4 182 14 188 48C194 82 170 115 100 162Z" fill="url(#hg)"/></svg><b></b></div>`;
  h.querySelector("b").textContent = couple.partner_name;
  $("heart").classList.toggle("on", partnerOnline);
}
// إطار على طراز المعابد الرومانية
function roman(){
  const box = el("div","roman");
  box.innerHTML = `<svg class="roof" viewBox="0 0 300 44" preserveAspectRatio="none"><path d="M0 40L150 2L300 40Z" fill="#efe6d6" stroke="#b8943f" stroke-width="3"/><path d="M34 36L150 9L266 36Z" fill="none" stroke="#b8943f" stroke-width="1"/><rect y="39" width="300" height="5" fill="#b8943f"/></svg>
    <span class="seal">❦</span>
    <div class="temple"><i></i><div><small></small><b id="since"></b><div id="days"></div></div><i></i></div><div class="base"></div>`;
  box.querySelector("small").textContent = t("since");
  return box;
}

let appVisible = true;
window.setVisible = v => { appVisible = v; beatNow(); };
async function beatNow(){
  if (!session || !couple) return;
  try {
    partnerOnline = await rpc("heartbeat", {p_here: appVisible && !document.hidden});
    const h = document.getElementById("heart");
    if (h) h.classList.toggle("on", partnerOnline);
  } catch(e){}
}
setInterval(()=>{ if (appVisible && !document.hidden) beatNow(); }, 12000);
document.addEventListener("visibilitychange", beatNow);

// ===== إعدادات: تاريخ الارتباط ومفتاح البحث =====
function extraSettings(page){
  const date = el("div","card"), key = el("div","card");
  date.innerHTML = `<b></b><input type="date" id="a_day"><button id="a_save"></button>`;
  key.innerHTML = `<b></b><input id="k_val" dir="ltr" autocomplete="off" autocapitalize="off"><button id="k_save"></button>`;
  date.querySelector("b").textContent = t("anniv");
  key.querySelector("b").textContent = t("yt_key");
  page.prepend(date, key);
  $("a_save").textContent = $("k_save").textContent = t("save");
  const since = new Date(couple.since);
  $("a_day").value = new Date(since - since.getTimezoneOffset()*60000).toISOString().slice(0,10);
  $("a_day").max = todayIso();
  $("a_save").onclick = e => run(e.target, async()=>{
    if (!$("a_day").value) return;
    await rpc("set_anniversary", {p_day:$("a_day").value});
    couple = await rpc("my_couple"); ping(); e.target.textContent = t("saved");
  });
  $("k_save").onclick = e => run(e.target, async()=>{
    const v = $("k_val").value.trim();
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(v)) throw new Error(t("bad_key"));
    await rpc("set_youtube_key", {p_key:v}); $("k_val").value = ""; e.target.textContent = t("saved");
  });
}

// ===== البحث عن أغنية =====
async function findSongs(words){
  const rows = await api("/rest/v1/couple_settings?select=youtube_key&couple_id=eq."+couple.id);
  if (!rows.length) throw new Error(t("yt_need"));
  const q = new URLSearchParams({part:"snippet", type:"video", videoEmbeddable:"true", maxResults:"12", q:words, key:rows[0].youtube_key});
  const res = await fetch("https://www.googleapis.com/youtube/v3/search?"+q);
  if (!res.ok) throw new Error(t("bad_key"));
  const plain = s => new DOMParser().parseFromString(s,"text/html").documentElement.textContent;
  return (await res.json()).items.map(i => ({id:i.id.videoId, title:plain(i.snippet.title), by:plain(i.snippet.channelTitle), img:i.snippet.thumbnails.default.url}));
}

// ===== الرسمة: صورة شفافة، مراية بخار، وبصمة بوسة =====
function lips(g, x, y, size){
  const c = document.createElement("canvas"); c.width = 240; c.height = 180;
  const l = c.getContext("2d"); l.translate(120,90); l.scale(2,2);
  l.fillStyle = "#c8003c";
  l.beginPath(); // الشفة العليا
  l.moveTo(-50,0); l.bezierCurveTo(-32,-8,-22,-30,-10,-26); l.quadraticCurveTo(0,-17,10,-26); l.bezierCurveTo(22,-30,32,-8,50,0);
  l.bezierCurveTo(25,-3,12,1,0,-1); l.bezierCurveTo(-12,1,-25,-3,-50,0); l.fill();
  l.beginPath(); // الشفة السفلى
  l.moveTo(-50,1); l.bezierCurveTo(-25,4,-10,5,0,4); l.bezierCurveTo(10,5,25,4,50,1); l.bezierCurveTo(30,38,-30,38,-50,1); l.fill();
  // تجاعيد وحبيبات تجعلها تشبه أثر أحمر الشفاه
  l.globalCompositeOperation = "destination-out"; l.lineCap = "round";
  for (let i=0;i<70;i++){
    const px = Math.random()*92-46, py = Math.random()*54-24, len = 3+Math.random()*9;
    l.strokeStyle = `rgba(0,0,0,${.25+Math.random()*.55})`; l.lineWidth = .4+Math.random()*1.1;
    l.beginPath(); l.moveTo(px,py); l.quadraticCurveTo(px+px/40, py+len/2, px+px/14, py+len); l.stroke();
  }
  for (let i=0;i<500;i++){ l.fillStyle = `rgba(0,0,0,${Math.random()*.6})`; l.fillRect(Math.random()*100-50, Math.random()*60-28, 1, 1); }
  g.save(); g.translate(x,y); g.rotate((Math.random()-.5)*.35); g.globalAlpha = .68;
  g.drawImage(c, -.6*size, -.45*size, 1.2*size, .9*size);
  g.restore();
}
function fog(g, w, h){
  const grad = g.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,"#dfe9ee"); grad.addColorStop(.5,"#b9c9d3"); grad.addColorStop(1,"#d5dfe6");
  g.fillStyle = grad; g.fillRect(0,0,w,h);
  for (let i=0;i<900;i++){
    g.fillStyle = `rgba(255,255,255,${.15+Math.random()*.4})`;
    g.beginPath(); g.arc(Math.random()*w, Math.random()*h, Math.random()*2.6, 0, 7); g.fill();
  }
}
function loadImage(file){
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = ()=>{ URL.revokeObjectURL(url); ok(img); };
    img.onerror = ()=>{ URL.revokeObjectURL(url); no(new Error(t("bad"))); };
    img.src = url;
  });
}
