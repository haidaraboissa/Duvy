const T = {
 ar:{email:"البريد الإلكتروني",pass:"كلمة السر (6 أحرف على الأقل)",login:"دخول",signup:"حساب جديد",
  profile:"عرّفنا عليك",name:"اسمك",gender:"الجنس",male:"ذكر",female:"أنثى",birth:"تاريخ الميلاد",save:"حفظ",
  pair:"اربط حسابك مع شريكك",make:"أنشئ كود",or:"أو أدخل كود شريكك",join:"ربط",waiting:"أرسل هذا الكود لشريكك (صالح 24 ساعة)",
  write:"اكتب رسالة",send:"إرسال",unpair:"فك الارتباط",confirm:"متأكد من فك الارتباط؟ ستختفي المحادثة عند الطرفين.",
  logout:"خروج",big:"الملف كبير، الحد 10 ميغا",bad:"نوع الملف غير مدعوم",mic:"تعذر استخدام الميكروفون",nokey:"المفتاح غير موجود. راجع خطوة SUPABASE_KEY وأعد البناء.",
  age:"التطبيق لعمر 18 سنة وما فوق",code_bad:"الكود خاطئ أو منتهي",net:"مشكلة بالاتصال، حاول مجدداً",confirm_email:"أوقف خيار Confirm email في Supabase"},
 en:{email:"Email",pass:"Password (at least 6 characters)",login:"Log in",signup:"Create account",
  profile:"About you",name:"Your name",gender:"Gender",male:"Male",female:"Female",birth:"Birth date",save:"Save",
  pair:"Link with your partner",make:"Create a code",or:"Or enter your partner's code",join:"Link",waiting:"Send this code to your partner (valid 24 hours)",
  write:"Write a message",send:"Send",unpair:"Unlink",confirm:"Unlink? The chat will disappear for both of you.",
  logout:"Log out",big:"File too large, limit is 10 MB",bad:"File type not supported",mic:"Cannot use the microphone",nokey:"Key missing. Check the SUPABASE_KEY step and rebuild.",
  age:"This app is for ages 18 and over",code_bad:"Wrong or expired code",net:"Connection problem, try again",confirm_email:"Turn off Confirm email in Supabase"}
};
const lang = (navigator.language||"ar").startsWith("ar") ? "ar" : "en";
const t = k => T[lang][k];
document.documentElement.lang = lang;
document.documentElement.dir = lang==="ar" ? "rtl" : "ltr";

const $ = id => document.getElementById(id);
const app = $("app");
let session = null, timer = null, me = null, couple = null;
try { session = JSON.parse(localStorage.getItem("session")); } catch(e) {}

function keep(s){
  session = s ? {access_token:s.access_token, refresh_token:s.refresh_token, uid:s.user.id} : null;
  localStorage.setItem("session", JSON.stringify(session));
}

async function api(path, opt={}, retry=true){
  const headers = {apikey: CONFIG.key, ...(opt.headers||{})};
  if (session) headers.Authorization = "Bearer " + session.access_token;
  let body = opt.body;
  if (opt.json !== undefined){ headers["Content-Type"]="application/json"; body = JSON.stringify(opt.json); }
  const res = await fetch(CONFIG.url + path, {method: opt.method || (body?"POST":"GET"), headers, body});
  if (res.status === 401 && session && retry){ await refresh(); return api(path, opt, false); }
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch(e) {}
  if (!res.ok){
    const err = new Error((data && (data.message || data.msg || data.error_description)) || res.status);
    err.status = res.status; throw err;
  }
  return data;
}

let refreshing = null;
function refresh(){
  if (!refreshing) refreshing = (async()=>{
    const res = await fetch(CONFIG.url+"/auth/v1/token?grant_type=refresh_token",
      {method:"POST",headers:{apikey:CONFIG.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:session.refresh_token})});
    if (res.ok) keep(await res.json());
    else if (res.status < 500){ keep(null); showAuth(); throw new Error("session"); }
    else throw new Error("net");
  })().finally(()=>refreshing=null);
  return refreshing;
}

const rpc = (fn, args={}) => api("/rest/v1/rpc/"+fn, {json:args});

function message(e){
  const m = String(e && e.message || e);
  if (m.includes("AGE")) return t("age");
  if (m.includes("CODE")) return t("code_bad");
  if (e instanceof TypeError) return t("net");
  return m;
}
function fail(e){ const el=$("err"); if(el) el.textContent = message(e); }
async function run(btn, fn){
  if (btn) btn.disabled = true;
  if ($("err")) $("err").textContent = "";
  try { await fn(); } catch(e){ fail(e); }
  if (btn) btn.disabled = false;
}

function screen(title, html, actions=""){
  clearTimeout(timer); timer = null;
  app.innerHTML = `<header><b id="title"></b><span>${actions}</span></header>${html}<div class="err" id="err"></div>`;
  $("title").textContent = title;
}

function showAuth(){
  screen("Duvy", `<div class="page">
    <input id="email" type="email" dir="ltr" placeholder="${t("email")}">
    <input id="pass" type="password" dir="ltr" placeholder="${t("pass")}">
    <button id="in">${t("login")}</button><button class="alt" id="up">${t("signup")}</button></div>`);
  const auth = (btn, path) => run(btn, async()=>{
    keep(null);
    const data = await api(path, {json:{email:$("email").value.trim(), password:$("pass").value}});
    if (!data.access_token) throw new Error(t("confirm_email"));
    keep(data); await route();
  });
  $("in").onclick = e => auth(e.target, "/auth/v1/token?grant_type=password");
  $("up").onclick = e => auth(e.target, "/auth/v1/signup");
  if (!CONFIG.key || CONFIG.key.startsWith("__")) fail(t("nokey"));
}

function logoutButton(){ return `<button id="out">${t("logout")}</button>`; }
function bindLogout(){ $("out").onclick = ()=>{ keep(null); showAuth(); }; }

function showProfile(){
  screen(t("profile"), `<div class="page">
    <input id="name" maxlength="30" placeholder="${t("name")}">
    <select id="gender"><option value="">${t("gender")}</option><option value="male">${t("male")}</option><option value="female">${t("female")}</option></select>
    <label>${t("birth")}<input id="birth" type="date"></label>
    <button id="save">${t("save")}</button></div>`, logoutButton());
  bindLogout();
  $("save").onclick = e => run(e.target, async()=>{
    if (!$("name").value.trim() || !$("gender").value || !$("birth").value) return;
    await rpc("save_profile", {p_name:$("name").value.trim(), p_gender:$("gender").value, p_birth:$("birth").value});
    await route();
  });
}

function showPair(){
  screen(t("pair"), `<div class="page">
    <button id="make">${t("make")}</button><div id="mine"></div>
    <p>${t("or")}</p>
    <input id="code" dir="ltr" maxlength="8" autocapitalize="characters">
    <button class="alt" id="join">${t("join")}</button></div>`, logoutButton());
  bindLogout();
  $("make").onclick = e => run(e.target, async()=>{
    const code = await rpc("create_code");
    $("mine").innerHTML = `<div class="code" id="shown"></div><p>${t("waiting")}</p>`;
    $("shown").textContent = code;
  });
  $("join").onclick = e => run(e.target, async()=>{
    const ok = await rpc("join_code", {p_code:$("code").value.trim().toUpperCase()});
    if (!ok) throw new Error("CODE");
    await route();
  });
  const watch = async()=>{
    const mine = timer;
    try { const c = await rpc("my_couple"); if (timer!==mine) return; if (c) return route(); } catch(e){}
    if (timer===mine) timer = setTimeout(watch, 4000);
  };
  timer = setTimeout(watch, 4000);
}

function showChat(){
  screen(couple.partner_name, `<div id="list"></div>
    <footer>
      <button class="alt" id="attach">📎</button><button class="alt" id="mic">🎤</button>
      <input type="text" id="text" maxlength="4000" placeholder="${t("write")}">
      <button id="send">${t("send")}</button>
      <input type="file" id="file" accept="image/*,video/*,audio/*" hidden>
    </footer>`, `<button id="unpair">${t("unpair")}</button> ${logoutButton()}`);
  bindLogout();
  const list = $("list"), seen = new Set();
  let last = 0, busy = null;

  function draw(m){
    if (seen.has(m.id)) return;
    seen.add(m.id); last = Math.max(last, m.id);
    const box = document.createElement("div");
    box.className = "msg" + (m.sender===session.uid ? " me" : "");
    box.dataset.id = m.id;
    if (m.kind==="text") box.append(document.createTextNode(m.body));
    else {
      const el = document.createElement(m.kind==="image" ? "img" : m.kind);
      if (m.kind!=="image"){ el.controls = true; el.preload = "metadata"; }
      api("/storage/v1/object/sign/media/"+m.media_path, {json:{expiresIn:86400}})
        .then(r => el.src = CONFIG.url + "/storage/v1" + r.signedURL).catch(fail);
      box.append(el);
    }
    const time = document.createElement("div");
    time.className = "time";
    time.textContent = new Date(m.created_at).toLocaleTimeString(lang, {hour:"2-digit",minute:"2-digit"});
    box.append(time);
    const after = [...list.children].find(c => Number(c.dataset.id) > m.id);
    list.insertBefore(box, after || null);
  }

  function load(){
    if (!busy) busy = (async()=>{
      const base = "/rest/v1/messages?select=*&couple_id=eq."+couple.id;
      const rows = last
        ? await api(base+"&id=gt."+Math.max(0,last-20)+"&order=id.asc&limit=200")
        : (await api(base+"&order=id.desc&limit=100")).reverse();
      if (!list.isConnected) return;
      const bottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
      const before = seen.size;
      rows.forEach(draw);
      if (seen.size>before && bottom) list.scrollTop = list.scrollHeight;
    })().finally(()=>busy=null);
    return busy;
  }

  async function poll(){
    const mine = timer;
    try {
      const c = await rpc("my_couple");
      if (!list.isConnected) return;
      if (!c) return route();
      await load();
    } catch(e){ fail(e); }
    if (list.isConnected && timer===mine) timer = setTimeout(poll, 3000);
  }

  const post = async fields => {
    await api("/rest/v1/messages", {json:{couple_id:couple.id, sender:session.uid, ...fields}, headers:{Prefer:"return=minimal"}});
    if (busy) await busy;
    await load(); list.scrollTop = list.scrollHeight;
  };

  async function sendFile(blob, mime){
    const kind = mime.split("/")[0];
    if (!["image","video","audio"].includes(kind)) throw new Error(t("bad"));
    if (blob.size > 10*1024*1024) throw new Error(t("big"));
    const ext = (mime.split("/")[1]||"bin").split(";")[0].replace(/[^a-z0-9]/gi,"");
    const path = `${couple.id}/${crypto.randomUUID()}.${ext}`;
    await api("/storage/v1/object/media/"+path, {method:"POST", body:blob, headers:{"Content-Type":mime.split(";")[0]}});
    await post({kind, media_path:path});
  }

  $("send").onclick = e => run(e.target, async()=>{
    const body = $("text").value.trim();
    if (!body) return;
    await post({kind:"text", body});
    $("text").value = "";
  });
  $("attach").onclick = ()=>$("file").click();
  $("file").onchange = () => run($("attach"), async()=>{
    const f = $("file").files[0];
    $("file").value = "";
    if (f) await sendFile(f, f.type);
  });

  let rec = null;
  $("mic").onclick = () => run(null, async()=>{
    if (rec){ rec.stop(); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
    catch(e){ throw new Error(t("mic")); }
    const chunks = [], r = new MediaRecorder(stream);
    r.ondataavailable = e => chunks.push(e.data);
    r.onstop = () => {
      rec = null; stream.getTracks().forEach(x=>x.stop());
      if (!list.isConnected) return;
      $("mic").textContent = "🎤";
      const type = "audio/" + ((r.mimeType||"audio/webm").split("/")[1]);
      run($("mic"), ()=>sendFile(new Blob(chunks,{type}), type));
    };
    r.start(); rec = r; $("mic").textContent = "⏹️";
    setTimeout(()=>{ if (r.state==="recording") r.stop(); }, 120000);
  });

  $("unpair").onclick = e => {
    if (confirm(t("confirm"))) run(e.target, async()=>{ await rpc("unpair"); await route(); });
  };
  timer = setTimeout(poll, 0);
}

async function route(){
  if (!session) return showAuth();
  try {
    const rows = await api("/rest/v1/profiles?select=*&id=eq."+session.uid);
    if (!session) return;
    me = rows[0];
    if (!me) return showProfile();
    couple = await rpc("my_couple");
    couple ? showChat() : showPair();
  } catch(e){
    if (!session) return;
    screen("Duvy", `<div class="page"><button id="again">↻</button></div>`, logoutButton());
    bindLogout(); $("again").onclick = route; fail(e);
  }
}
route();
