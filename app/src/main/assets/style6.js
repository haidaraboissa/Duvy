// المظهر والإضافات: القلب النابض، الإطار الروماني، أيقونات مرسومة، تاريخ الارتباط
Object.assign(T.ar, {anniv:"تاريخ ارتباطكم",bad_date:"التاريخ غير صحيح",
  photo_add:"صورة",heart_btn:"❤️ قلب",photo_del:"شيل الصورة",txt_size:"حجم الكتابة",done:"تم",opacity:"شفافية الصورة",kiss:"💋 بوسة",kiss_hint:"بوس الشاشة أو المسها لتطبع البوسة",heart_hint:"المس الورقة لتطبع قلب",txt_hint:"اسحب الكتابة لتحركها، واختار لونها من الألوان",
  hours:"ساعة حكي",typing:"عم يكتب…",find_song:"🎵 دوّر على أغنية",song_send:"❤️ ابعتها لنسمعها سوا",song_hint:"دوّر على الأغنية وافتحها، وبعدها اكبس هون",song_phone:"البحث بيشتغل من تطبيق الموبايل",hide_gift:"لا تعرض الهدية بالواجهة",
  got_msg:"💬 وصلتك رسالة",got_loc:"📍 وصلك موقع",perm_t:"فعّل التنبيهات",perm_notify:"🔔 اسمح بالإشعارات",perm_battery:"🔋 خليه يشتغل والتطبيق مسكر",perm_overlay:"🎨 اسمح للرسمة تظهر عند فتح الموبايل",
  n_running:"شغّال لتوصلك رسائل حبيبك",n_message:"💬 رسالة من {n}",n_location:"📍 {n} بعتلك موقع",n_gift:"🎁 هدية من {n}",n_play:"🎵 {n} بدو تسمعوا سوا",n_nudge:"💗 {n}: اشتقتلك",n_upset:"💔 {n} مزعوج منك",n_mood:"🌸 تغيّر مزاج {n}",n_drawing:"💌 من إيد {n} لقلبك"});
Object.assign(T.en, {anniv:"Your relationship date",bad_date:"Invalid date",
  photo_add:"Photo",heart_btn:"❤️ Heart",photo_del:"Remove photo",txt_size:"Text size",done:"Done",opacity:"Photo opacity",kiss:"💋 Kiss",kiss_hint:"Kiss or touch the screen to leave a print",heart_hint:"Touch the paper to stamp a heart",txt_hint:"Drag the text to move it, pick its color below",
  hours:"hours of chat",typing:"typing…",find_song:"🎵 Find a song",song_send:"❤️ Send it to listen together",song_hint:"Search, open the song, then tap here",song_phone:"Search works in the phone app",hide_gift:"Don't show the gift on the home screen",
  got_msg:"💬 New message",got_loc:"📍 Location received",perm_t:"Turn on alerts",perm_notify:"🔔 Allow notifications",perm_battery:"🔋 Keep working when closed",perm_overlay:"🎨 Show drawings when the phone opens",
  n_running:"Running to deliver your partner's messages",n_message:"💬 Message from {n}",n_location:"📍 {n} sent a location",n_gift:"🎁 A gift from {n}",n_play:"🎵 {n} wants to listen together",n_nudge:"💗 {n} misses you",n_upset:"💔 {n} is upset with you",n_mood:"🌸 {n}'s mood changed",n_drawing:"💌 From {n} to you"});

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

// ===== اسم الشريك داخل قلب: ينبض حين يكون متصلاً، ويتناوب مع كلمات حلوة =====
const WORDS = {
  ar:{female:["حبيبتي","روحي","معشوقتي","توأم روحي","هي إلي","نبض قلبي","عمري","أميرتي"], male:["حبيبي","روحي","معشوقي","توأم روحي","هو إلي","نبض قلبي","عمري","سندي"]},
  en:{female:["My love","My soul","My darling","My soulmate","She's mine","My heartbeat","My life","My queen"], male:["My love","My soul","My darling","My soulmate","He's mine","My heartbeat","My life","My rock"]}
};
let partnerOnline = false, wordStep = 0;
function heartText(){
  const gender = couple.partner_gender || (me.gender==="male" ? "female" : "male"), list = WORDS[lang][gender];
  return wordStep % 2 ? list[(wordStep >> 1) % list.length] : couple.partner_name;
}
setInterval(()=>{
  if (!couple || !me) return;
  wordStep++;
  document.querySelectorAll("#heart b").forEach(b => { b.textContent = heartText(); b.classList.remove("fade"); void b.offsetWidth; b.classList.add("fade"); });
}, 3300);
const HEART = `<svg viewBox="0 0 200 170"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8264f"/><stop offset="1" stop-color="#5c0620"/></linearGradient></defs>
  <path d="M100 162C30 115 6 82 12 48C18 14 52 4 76 16C88 22 96 32 100 42C104 32 112 22 124 16C148 4 182 14 188 48C194 82 170 115 100 162Z" fill="url(#hg)" stroke="#f6dc8d" stroke-width="3"/></svg>`;
function heartBox(){
  const box = el("div"); box.id = "heart";
  const [h1, h2, line] = STYLES[styleName()].heart;
  box.innerHTML = HEART.split("#b8264f").join(h1).split("#5c0620").join(h2).split("#f6dc8d").join(line); box.append(el("b","",heartText()));
  box.classList.toggle("on", partnerOnline);
  return box;
}
// القلب داخل الصفحة نفسها فيتحرك معها ولا يتراكب شيء تحته
function heartHeader(){
  document.querySelector("header").remove();
  const page = document.querySelector(".page");
  page.classList.add("home");
  page.prepend(heartBox());
}

// ===== تاريخ الارتباط داخل إكليل ورد =====
function wreath(){
  const name = styleName(), box = el("div","wreath "+name);
  const text = `<small></small><b id="since"></b><span id="days"></span>`;
  const defs = (a, b) => `<defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const arts = {
    // حلقة سميكة بتدرج، وتحتها ظل ناعم
    clay:`${defs("#6C63FF","#FF6584")}<circle cx="160" cy="156" r="124" fill="none" stroke="#c9ced6" stroke-width="26"/><circle cx="160" cy="150" r="124" fill="none" stroke="url(#wg)" stroke-width="26"/><path d="M60 98A112 112 0 0 1 150 38" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`,
    // دائرة زجاج مصنفرة
    glass:`<defs><radialGradient id="wg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".18"/></radialGradient></defs><circle cx="160" cy="150" r="126" fill="url(#wg)" stroke="#fff" stroke-opacity=".85" stroke-width="3"/><circle cx="160" cy="150" r="108" fill="none" stroke="#fff" stroke-opacity=".45"/><path d="M62 100A110 110 0 0 1 140 44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".9"/>`,
    // دائرتان متداخلتان بتدرجين
    vibrant:`<defs><linearGradient id="wa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF4757"/><stop offset="1" stop-color="#ff9f43"/></linearGradient><linearGradient id="wb" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ED573"/><stop offset="1" stop-color="#17b8e0"/></linearGradient></defs><circle cx="116" cy="156" r="92" fill="none" stroke="#00000026" stroke-width="20"/><circle cx="204" cy="156" r="92" fill="none" stroke="#00000026" stroke-width="20"/><circle cx="116" cy="150" r="92" fill="none" stroke="url(#wa)" stroke-width="20"/><circle cx="204" cy="150" r="92" fill="none" stroke="url(#wb)" stroke-width="20" stroke-opacity=".92"/>`
  };
  if (name==="neu") box.innerHTML = `<div><div class="well">${text}</div></div>`;
  else box.innerHTML = `<svg viewBox="12 2 296 296">${arts[name]}</svg><div>${text}</div>`;
  box.querySelector("small").textContent = t("since");
  return box;
}

// ===== أرقام بأشكال تناسب معناها =====
const SHAPES = {
  s_m:`<rect x="4" y="16" width="92" height="66" rx="8" fill="#fff1c1" stroke="#7a0e2e" stroke-width="4"/><path d="M6 20L50 50L94 20" fill="none" stroke="#7a0e2e" stroke-width="4"/><circle cx="50" cy="50" r="7" fill="#b8264f"/>`,
  s_w:`<path d="M50 24C36 12 18 12 5 18V84C18 78 36 80 50 90C64 80 82 78 95 84V18C82 12 64 12 50 24Z" fill="#fff1c1" stroke="#7a0e2e" stroke-width="4"/><path d="M50 24V40M14 31q12-3 26 3M60 34q14-6 26-3" fill="none" stroke="#7a0e2e" stroke-width="2.500" opacity=".7"/>`,
  s_e:`<circle cx="50" cy="50" r="46" fill="#ffe08a" stroke="#7a0e2e" stroke-width="4"/><path d="M27 33q7-9 14 0M59 33q7-9 14 0" fill="none" stroke="#7a0e2e" stroke-width="4" stroke-linecap="round"/><path d="M30 76q20 16 40 0" fill="none" stroke="#7a0e2e" stroke-width="4" stroke-linecap="round"/>`,
  s_g:`<rect x="12" y="38" width="76" height="56" rx="5" fill="#fff1c1" stroke="#7a0e2e" stroke-width="4"/><rect x="6" y="24" width="88" height="18" rx="4" fill="#b8264f" stroke="#7a0e2e" stroke-width="3"/><path d="M50 24C34 2 18 12 28 22ZM50 24C66 2 82 12 72 22Z" fill="#b8264f" stroke="#7a0e2e" stroke-width="3"/>`,
  s_h:`<circle cx="50" cy="52" r="44" fill="#fff1c1" stroke="#7a0e2e" stroke-width="6"/><path d="M50 14v9M50 81v9M12 52h9M79 52h9" stroke="#7a0e2e" stroke-width="4"/><path d="M50 52V30M50 52h17" stroke="#b8264f" stroke-width="3" opacity=".45"/>`
};
const SHAPE_Y = {s_m:68, s_w:62, s_e:55, s_g:68, s_h:56};
function statShape(id, label){
  const box = el("button","stat"), art = el("span"), num = el("b","","…");
  art.innerHTML = `<svg viewBox="0 0 100 100">${tint(SHAPES[id], STYLES[styleName()].art ? "art" : "icons")}</svg>`;
  num.id = id; num.style.top = SHAPE_Y[id] + "%"; art.append(num); box.append(art, el("small","",label));
  box.onclick = ()=>{
    if (num.dataset.full === undefined) return;
    const {pop, card} = popup();
    card.append(el("div","huge",num.dataset.full), el("b","",label));
    pop.onclick = ()=>pop.remove();
  };
  return box;
}
// الرقم يصغر ليبقى كاملاً داخل الشكل، وفوق 9999 يظهر +9999
function setStat(id, value){
  const num = $(id); if (!num) return;
  const text = value > 9999 ? "+9999" : String(value);
  num.dataset.full = Number(value).toLocaleString("en-US");
  num.textContent = text;
  num.style.fontSize = [0,24,22,19,16,14][Math.min(5, text.length)] + "px";
}

// ===== أيقونات الأقسام =====
const svg = body => `<svg viewBox="0 0 48 48" width="50" height="50">${body}</svg>`;
const ICONS = {
  open: svg(`<path d="M6 10h36a3 3 0 013 3v18a3 3 0 01-3 3H22l-11 9v-9H6a3 3 0 01-3-3V13a3 3 0 013-3z" fill="#7a0e2e"/><g fill="#fff1c1"><circle class="a-dot" cx="14" cy="22" r="3.500"/><circle class="a-dot d2" cx="24" cy="22" r="3.500"/><circle class="a-dot d3" cx="34" cy="22" r="3.500"/></g>`),
  nud: `<span class="pokeicon"><span class="a-poke">👉</span><span>❤️</span></span>`,
  gif: svg(`<path class="a-pop" d="M24 26C14 19 17 11 21 12c2 0 3 2 3 3 0-1 1-3 3-3 4-1 7 7-3 14z" fill="#e0345f"/><rect x="9" y="24" width="30" height="20" rx="2" fill="#7a0e2e"/><rect x="21" y="24" width="6" height="20" fill="#f6c945"/><g class="a-lid"><rect x="6" y="18" width="36" height="8" rx="2" fill="#a3173f"/><rect x="21" y="18" width="6" height="8" fill="#f6c945"/><path d="M24 18c-8-11-15-3-8 0zM24 18c8-11 15-3 8 0z" fill="#f6c945"/></g>`),
  drw: svg(`<path d="M22 8C10 8 3 17 3 26s9 17 19 17c6 0 3-7 8-9s13 1 13-9S34 8 22 8z" fill="#7a0e2e"/><circle cx="13" cy="21" r="4" fill="#ffd54f"/><circle cx="23" cy="16" r="4" fill="#4fc3f7"/><circle cx="13" cy="32" r="4" fill="#81c784"/><circle cx="23" cy="35" r="3.500" fill="#fff1c1"/><g class="a-brush"><path d="M44 4L29 23" stroke="#8d5524" stroke-width="4" stroke-linecap="round"/><path d="M30 21c-6 0-3 7-8 9 7 3 12-1 11-6z" fill="#e0345f"/></g>`),
  occ: svg(`<rect x="6" y="10" width="36" height="33" rx="4" fill="#fff" stroke="#7a0e2e" stroke-width="3"/><path d="M6 14a4 4 0 014-4h28a4 4 0 014 4v6H6z" fill="#7a0e2e"/><path d="M15 6v8M33 6v8" stroke="#f6c945" stroke-width="4" stroke-linecap="round"/><path class="a-flip" d="M24 39c-12-8-8-17-3-15 2 .5 3 2 3 3 0-1 1-2.500 3-3 5-2 9 7-3 15z" fill="#b8264f"/>`),
  mood: svg(`<g class="a-bloom">${[0,60,120,180,240,300].map(d=>`<ellipse cx="24" cy="12" rx="7" ry="10" fill="#b8264f" stroke="#fff1c1" transform="rotate(${d} 24 24)"/>`).join("")}<circle cx="24" cy="24" r="7" fill="#f6c945"/></g>`),
  loc: `<span class="a-hop">${MAP_ICON}</span>`,
  ups: svg(`<path class="a-left" d="M23 41C2 28 1 16 8 11c6-4 13-1 15 4l-4 8 7 6z" fill="#7a0e2e"/><path class="a-right" d="M26 41l3-12-7-6 4-8c2-5 9-8 15-4 7 5 6 17-15 30z" fill="#a3173f"/>`),
  set: svg(`<g class="a-spin"><g fill="#7a0e2e">${[0,45,90,135,180,225,270,315].map(d=>`<rect x="20" y="3" width="8" height="10" rx="2" transform="rotate(${d} 24 24)"/>`).join("")}<circle cx="24" cy="24" r="15"/></g><circle cx="24" cy="24" r="6" fill="#fff1c1"/></g>`)
};
// أيقونة بعد أيقونة: كل واحدة تكمل حركتها، وبعد الأخيرة نبدأ من جديد
let iconRound = 0;
async function playIcons(){
  const grid = document.getElementById("grid"), mine = ++iconRound;
  if (!grid) return;
  grid.querySelectorAll(".go").forEach(x => x.classList.remove("go"));
  const pause = ms => new Promise(ok => setTimeout(ok, ms));
  for (let i=0; mine===iconRound && grid.isConnected; i++){
    const tile = grid.children[i % grid.children.length];
    if (!tile || document.hidden){ await pause(1000); continue; }
    void tile.offsetWidth; tile.classList.add("go");
    const moves = tile.getAnimations ? tile.getAnimations({subtree:true}) : [];
    await (moves.length ? Promise.all(moves.map(m => m.finished.catch(()=>{}))) : pause(2500));
    await pause(150);
    tile.classList.remove("go");
  }
}

// ===== الإشعارات والتطبيق مسكر (أوامر لأندرويد) =====
function native(cmd){
  if (location.host !== "appassets.duvy") return null;
  return window.prompt("duvy", JSON.stringify(cmd));
}
function deviceStatus(){ try { return JSON.parse(native({cmd:"status"})); } catch(e){ return null; } }
const NOTICES = ["running","message","location","gift","play","nudge","upset","mood","drawing","touch","letter","game","remind","garden","pet"];
let linking = false;
async function linkDevice(){
  const status = deviceStatus();
  const mine = session && couple && session.uid + ":" + couple.id + ":0.12";
  if (!status || !mine || linking || (status.device && localStorage.getItem("devFor")===mine)) return;
  linking = true;
  try {
    const device = await rpc("register_device");
    if (!session) return;
    native({cmd:"setup", url:CONFIG.url, key:CONFIG.key, device, texts:Object.fromEntries(NOTICES.map(k => [k, t("n_"+k)]))});
    localStorage.setItem("devFor", mine);
    if (!status.notify) native({cmd:"notify"});
  } finally { linking = false; }
}
// أزرار الأذونات، تظهر فقط لما هو ناقص
function permsCard(){
  const status = deviceStatus();
  if (!status) return null;
  const missing = ["notify","battery","overlay"].filter(k => !status[k]);
  if (!missing.length) return null;
  const card = el("div","card");
  card.append(el("b","",t("perm_t")));
  missing.forEach(k => {
    const b = el("button","alt",t("perm_"+k));
    b.onclick = ()=>native({cmd:k});
    card.append(b);
  });
  return card;
}

let appVisible = true;
window.setVisible = v => {
  appVisible = v; beatNow();
  if (!v) return;
  playIcons();
  // بعد العودة من شاشة الأذونات نحدّث البطاقة
  const box = document.getElementById("perms");
  if (box){ const card = permsCard(); box.replaceChildren(...(card ? [card] : [])); }
};
async function beatNow(){
  if (!session || !couple) return;
  try {
    partnerOnline = await rpc("heartbeat", {p_here: appVisible && !document.hidden});
    const h = document.getElementById("heart");
    if (h) h.classList.toggle("on", partnerOnline);
  } catch(e){}
}
setInterval(()=>{ if (appVisible && !document.hidden) beatNow(); }, 12000);
document.addEventListener("visibilitychange", ()=>{ beatNow(); if (!document.hidden) playIcons(); });

// ===== إعدادات: تاريخ الارتباط والأذونات =====
function extraSettings(page){
  const date = el("div","card");
  date.innerHTML = `<b></b><input type="date" id="a_day"><button id="a_save"></button>`;
  date.querySelector("b").textContent = t("anniv");
  const perms = el("div"), card = permsCard();
  perms.id = "perms"; if (card) perms.append(card);
  page.prepend(date, perms);
  $("a_save").textContent = t("save");
  const since = new Date(couple.since);
  $("a_day").value = new Date(since - since.getTimezoneOffset()*60000).toISOString().slice(0,10);
  $("a_day").max = todayIso();
  $("a_save").onclick = e => run(e.target, async()=>{
    if (!$("a_day").value) return;
    await rpc("set_anniversary", {p_day:$("a_day").value});
    couple = await rpc("my_couple"); ping(); e.target.textContent = t("saved");
  });
}

// ===== الرسمة: بصمة البوسة والقلب =====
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
function stampHeart(g, x, y, size, color){
  g.save(); g.translate(x,y); g.scale(size/100, size/100); g.fillStyle = color;
  g.beginPath(); g.moveTo(0,40);
  g.bezierCurveTo(-70,-4,-48,-52,-20,-42); g.bezierCurveTo(-8,-38,-2,-30,0,-22);
  g.bezierCurveTo(2,-30,8,-38,20,-42); g.bezierCurveTo(48,-52,70,-4,0,40);
  g.fill(); g.restore();
}
function loadImage(file){
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = ()=>{ URL.revokeObjectURL(url); ok(img); };
    img.onerror = ()=>{ URL.revokeObjectURL(url); no(new Error(t("bad"))); };
    img.src = url;
  });
}
