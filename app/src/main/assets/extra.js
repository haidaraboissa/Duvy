// مزعوج منك، الهدايا، الرسمة، الراديو والأغاني
Object.assign(T.ar, {gifts:"الهدايا",draw:"رسمة",music:"راديو وأغاني",upset:"مزعوج منك",loc_t:"موقعي",
  send_gift:"اختار هدية وابعتها",gift_sent:"انبعتت الهدية 💝",box:"صندوق هداياي",pick_show:"اكبس على هدية لتظهر بالواجهة",test_free:"بالنسخة التجريبية الهدايا بلا دفع",g_love:"بحبك",g_miss:"اشتقتلك",new_gift:"إلك هدية من",
  eraser:"ممحاة",undo:"تراجع",clear:"مسح",word:"اكتب كلمة",put:"ضيفها",send_draw:"ابعت الرسمة",draw_left:"باقي إلك اليوم",draw_sent:"انبعتت رسمتك 🎨",draw_limit:"خلصت رسمتين اليوم",draw_hint:"بتظهر لشريكك 5 ثواني لما يفتح التطبيق",
  up_on:"أنا مزعوج منك كتير",up_off:"خلص، ما عاد مزعوج 💞",up_mine:"إنت بحالة مزعوج منك",up_other:"فات بحالة مزعوج منك كتير",up_rules:"طول ما الحالة شغالة، لكل واحد: رسالتين وصورة بالساعة، ومقطع صوت ومقطع فيديو باليوم. وبتوصلكم ذكرى حلوة مرتين باليوم.",up_limit:"وصلت للحد المسموح بحالة مزعوج منك",
  m_title:"تذكروا… 💗",m_chat:"من حديثكم",m_photo:"صورة بعتها",m_nudges:"أكتر يوم نكزتوا بعض",m_times:"نكزة",m_time:"أكتر يوم حكيتوا فيه، تقريباً",m_min:"دقيقة",m_song:"غنية اختارها",
  radio:"راديو",song:"أغنية خاصة",all_c:"كل البلاد",search:"بحث",station:"اسم المحطة (اختياري)",no_res:"ما في نتائج",yt_find:"دوّر بيوتيوب",yt_paste:"الصق رابط الأغنية من يوتيوب",yt_send:"اهدي الأغنية",yt_bad:"الرابط مو صحيح",asked:"انبعت الطلب، ناطرين الموافقة",wants_radio:"بدو تسمعوا راديو",wants_song:"مهديك أغنية",yes:"موافق",no:"لا"});
Object.assign(T.en, {gifts:"Gifts",draw:"Drawing",music:"Radio & songs",upset:"Upset with you",loc_t:"My location",
  send_gift:"Pick a gift to send",gift_sent:"Gift sent 💝",box:"My gift box",pick_show:"Tap a gift to show it on the home screen",test_free:"Gifts are free in the test version",g_love:"Love you",g_miss:"Miss you",new_gift:"A gift from",
  eraser:"Eraser",undo:"Undo",clear:"Clear",word:"Write a word",put:"Add",send_draw:"Send drawing",draw_left:"Left today",draw_sent:"Drawing sent 🎨",draw_limit:"Both drawings used today",draw_hint:"Your partner sees it for 5 seconds on opening the app",
  up_on:"I am really upset with you",up_off:"I'm not upset anymore 💞",up_mine:"You are in upset mode",up_other:"is really upset with you",up_rules:"While on, each of you can send 2 messages and 1 photo per hour, 1 audio and 1 video per day. You both get a sweet memory twice a day.",up_limit:"Limit reached in upset mode",
  m_title:"Remember… 💗",m_chat:"From your chat",m_photo:"A photo sent by",m_nudges:"Your biggest nudge day",m_times:"nudges",m_time:"Your longest chat day, about",m_min:"minutes",m_song:"A song chosen by",
  radio:"Radio",song:"A song for you",all_c:"All countries",search:"Search",station:"Station name (optional)",no_res:"No results",yt_find:"Search YouTube",yt_paste:"Paste the YouTube link",yt_send:"Dedicate song",yt_bad:"Invalid link",asked:"Request sent, waiting",wants_radio:"wants to listen to the radio together",wants_song:"dedicated a song to you",yes:"Accept",no:"No"});

const GIFTS = {heart:"💖",kiss:"💋",bear:"🧸",rose:"🌹",letter:"💌",bouquet:"💐",love:"g_love",miss:"g_miss"};
function giftView(kind){
  const v = GIFTS[kind] || "🎁";
  return v.startsWith("g_") ? el("span","word",t(v)) : el("span","",v);
}
const nameOf = id => id===session.uid ? me.name : couple.partner_name;
const backButton = () => `<button id="back">${t("back")}</button>`;
const signed = (img, path) => api("/storage/v1/object/sign/media/"+path, {json:{expiresIn:3600}})
  .then(r => img.src = CONFIG.url + "/storage/v1" + r.signedURL);

// ===== الهدايا =====
function showGifts(){
  back = showHome;
  screen(t("gifts"), `<div class="page"><b>${t("send_gift")}</b><div class="gifts" id="shop"></div><div id="note"></div>
    <small>${t("test_free")}</small><b>${t("box")}</b><small>${t("pick_show")}</small><div class="gifts" id="mybox"></div></div>`, backButton());
  $("back").onclick = showHome;
  const mybox = $("mybox");
  const load = async()=>{
    const rows = await api("/rest/v1/gifts?select=*&recipient=eq."+session.uid+"&order=id.desc&limit=200");
    mybox.replaceChildren(...rows.map(g => {
      const b = el("button","gift"+(g.featured?" on":""));
      b.append(giftView(g.kind));
      b.onclick = ()=>run(b, async()=>{ await rpc("feature_gift",{p_id:g.id}); await load(); });
      return b;
    }));
    if (!rows.length) mybox.append(el("small","",t("none")));
  };
  Object.keys(GIFTS).forEach(kind => {
    const b = el("button","gift");
    b.append(giftView(kind));
    b.onclick = ()=>run(b, async()=>{ await rpc("send_gift",{p_kind:kind}); ping(); $("note").textContent = t("gift_sent"); });
    $("shop").append(b);
  });
  load().catch(fail);
}

// ===== الرسمة =====
function showDraw(){
  back = showHome;
  screen(t("draw"), `<div class="page">
    <small>${t("draw_hint")}</small>
    <canvas id="pad" width="600" height="750"></canvas>
    <div class="line"><button class="alt" id="d_kiss">${t("kiss")}</button><button class="alt" id="d_fog">${t("fog")}</button></div>
    <small id="k_hint" hidden>${t("kiss_hint")}</small>
    <div class="line"><button class="alt" id="d_photo">🖼️ ${t("photo_add")}</button><button class="alt" id="d_lip">👄 ${t("lip_photo")}</button></div>
    <label>${t("opacity")}<input type="range" id="d_alpha" min="10" max="100" value="45"></label>
    <input type="file" id="d_file" accept="image/*" hidden>
    <div class="colors" id="colors"></div>
    <div class="line"><button class="alt" id="d_er">${t("eraser")}</button><button class="alt" id="d_un">${t("undo")}</button><button class="alt" id="d_cl">${t("clear")}</button></div>
    <div class="line"><input id="d_word" maxlength="30" placeholder="${t("word")}"><button class="alt" id="d_put">${t("put")}</button></div>
    <div id="note"></div><button id="d_send">${t("send_draw")}</button></div>`, backButton());
  $("back").onclick = showHome;
  const pad = $("pad"), g = pad.getContext("2d"), history = [];
  let color = "#e91e63", erasing = false, drawing = false, used = false, kissing = false, blend = false;
  const white = ()=>{ g.fillStyle = "#fff"; g.fillRect(0,0,pad.width,pad.height); };
  const snap = ()=>{ history.push(g.getImageData(0,0,pad.width,pad.height)); if (history.length>15) history.shift(); };
  const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX-r.left)*pad.width/r.width, (e.clientY-r.top)*pad.height/r.height]; };
  white();
  const setKiss = on => { kissing = on; $("d_kiss").classList.toggle("on", on); $("k_hint").hidden = !on; };
  $("d_kiss").onclick = ()=>setKiss(!kissing);
  $("d_fog").onclick = ()=>{ snap(); fog(g, pad.width, pad.height); used = true; setKiss(true); };
  const pick = multiply => { blend = multiply; $("d_file").click(); };
  $("d_photo").onclick = ()=>pick(false);
  $("d_lip").onclick = ()=>pick(true);
  $("d_file").onchange = ()=>run(null, async()=>{
    const f = $("d_file").files[0]; $("d_file").value = "";
    if (!f) return;
    const img = await loadImage(f);
    if (!pad.isConnected) return;
    const k = Math.min(pad.width/img.width, pad.height/img.height), w = img.width*k, h = img.height*k;
    snap(); g.save();
    g.globalAlpha = Number($("d_alpha").value)/100;
    // الدمج بالضرب يخفي الورقة البيضاء ويبقي أثر الشفاه
    if (blend) g.globalCompositeOperation = "multiply";
    g.drawImage(img, (pad.width-w)/2, (pad.height-h)/2, w, h);
    g.restore(); used = true;
  });
  pad.onpointerdown = e => {
    if (kissing){
      snap(); used = true;
      const [x,y] = at(e), touch = Math.max(e.width||0, e.height||0);
      lips(g, x, y, Math.min(300, Math.max(150, touch*4)));
      return;
    }
    pad.setPointerCapture(e.pointerId); snap(); drawing = used = true;
    g.strokeStyle = erasing ? "#fff" : color; g.lineWidth = erasing ? 40 : 9; g.lineCap = g.lineJoin = "round";
    const [x,y] = at(e); g.beginPath(); g.moveTo(x,y); g.lineTo(x+.1,y); g.stroke();
  };
  pad.onpointermove = e => { if (!drawing) return; const [x,y] = at(e); g.lineTo(x,y); g.stroke(); };
  pad.onpointerup = pad.onpointercancel = ()=>{ drawing = false; };
  ["#e91e63","#d50000","#ff9100","#ffd600","#00c853","#00b0ff","#304ffe","#aa00ff","#111111"].forEach(c => {
    const b = el("button","dot"); b.style.background = c;
    b.onclick = ()=>{ color = c; erasing = false; setKiss(false); $("d_er").classList.remove("on"); };
    $("colors").append(b);
  });
  $("d_er").onclick = ()=>{ setKiss(false); erasing = !erasing; $("d_er").classList.toggle("on", erasing); };
  $("d_un").onclick = ()=>{ const last = history.pop(); if (last) g.putImageData(last,0,0); };
  $("d_cl").onclick = ()=>{ snap(); white(); used = false; };
  $("d_put").onclick = ()=>{
    const w = $("d_word").value.trim(); if (!w) return;
    snap(); used = true; g.fillStyle = color; g.font = "bold 64px sans-serif"; g.textAlign = "center";
    g.fillText(w, pad.width/2, pad.height/2, pad.width-40); $("d_word").value = "";
  };
  const count = async()=>{
    const n = await rpc("drawings_left"); if (!pad.isConnected) return;
    $("note").textContent = n ? t("draw_left")+": "+n : t("draw_limit");
    $("d_send").disabled = !n;
  };
  $("d_send").onclick = () => {
    if (!used) return;
    run($("d_send"), async()=>{
      if (!await rpc("drawings_left")) throw new Error("DRAW_LIMIT");
      const blob = await new Promise(ok => pad.toBlob(ok, "image/png"));
      const path = `${couple.id}/draw-${crypto.randomUUID()}.png`;
      await api("/storage/v1/object/media/"+path, {method:"POST", body:blob, headers:{"Content-Type":"image/png"}});
      await rpc("send_drawing", {p_path:path}); ping();
      history.length = 0; white(); used = false;
      await count(); $("note").textContent = t("draw_sent") + " — " + $("note").textContent;
    });
  };
  count().catch(fail);
}

// ===== مزعوج منك =====
function memoryCard(m){
  const card = el("div","card memory");
  card.append(el("b","",t("m_title")));
  const date = d => new Date(d).toLocaleDateString(lang);
  if (m.type==="chat"){
    card.append(el("small","",t("m_chat")+" · "+date(m.rows[0].created_at)));
    m.rows.forEach(r => card.append(el("div","said", nameOf(r.sender)+": "+(r.kind==="text" ? r.body : "📎"))));
  } else if (m.type==="photo"){
    const img = el("img"); signed(img, m.path).catch(()=>{});
    card.append(el("small","",t("m_photo")+" "+nameOf(m.sender)+" · "+date(m.at)), img);
  } else if (m.type==="nudges"){
    card.append(el("div","",t("m_nudges")), el("div","count",m.count+" "+t("m_times")+" · "+date(m.at)));
  } else if (m.type==="time"){
    card.append(el("div","",t("m_time")), el("div","count",m.minutes+" "+t("m_min")+" · "+date(m.at)));
  } else {
    card.append(el("div","",t("m_song")+" "+nameOf(m.sender)+" · "+date(m.at)), el("div","count","🎵 "+m.title));
  }
  return card;
}
const getUpset = () => api("/rest/v1/upsets?select=*&couple_id=eq."+couple.id).then(r => r[0] || null);
async function upsetInto(box){
  const u = await getUpset();
  if (!box.isConnected) return u;
  if (!u){ box.replaceChildren(); return null; }
  const card = el("div","card banner");
  card.append(el("b","", u.user_id===session.uid ? "💔 "+t("up_mine") : "💔 "+couple.partner_name+" "+t("up_other")), el("small","",t("up_rules")));
  const m = await rpc("upset_memory");
  if (box.isConnected) box.replaceChildren(card, ...(m ? [memoryCard(m)] : []));
  return u;
}
function showUpset(){
  back = showHome;
  screen(t("upset"), `<div class="page"><div id="state"></div><p id="rules">${t("up_rules")}</p><button id="u_btn" hidden></button></div>`, backButton());
  $("back").onclick = showHome;
  const state = $("state"), button = $("u_btn");
  const load = async()=>{
    const u = await upsetInto(state);
    if (!state.isConnected) return;
    $("rules").hidden = !!u;
    button.hidden = !!u && u.user_id!==session.uid;
    button.textContent = t(u ? "up_off" : "up_on");
    button.onclick = ()=>{
      if (!u && !confirm(t("up_on")+"؟")) return;
      run(button, async()=>{ await rpc("set_upset",{p_on:!u}); ping(); await load(); });
    };
  };
  load().catch(fail);
}

// ===== الراديو والأغاني =====
const RADIO = ["de1","de2","nl1","fi1","at1"].map(s => `https://${s}.api.radio-browser.info/json/stations/search`);
async function stations(country, name){
  const q = new URLSearchParams({hidebroken:"true", order:"clickcount", reverse:"true", limit:"80"});
  if (country) q.set("countrycode", country);
  if (name) q.set("name", name);
  for (const base of RADIO){
    try {
      const r = await fetch(base+"?"+q);
      if (r.ok) return (await r.json()).filter(s => (s.url_resolved||"").startsWith("https://")).slice(0,30);
    } catch(e){}
  }
  throw new Error(t("net"));
}
const videoId = v => { const m = v.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/); return m ? m[1] : null; };
async function askPlay(kind, title, url){
  await rpc("ask_play", {p_kind:kind, p_title:title.slice(0,120) || t(kind), p_url:url});
  ping(); if ($("note")) $("note").textContent = t("asked");
}
function showMusic(from){
  const leave = typeof from==="function" ? from : showHome;
  back = leave;
  const countries = ["SY","LB","JO","EG","SA","AE","IQ","MA","DZ","TR","FR","DE","ES","BR","PT","US","GB","CN"];
  screen(t("music"), `<div class="page"><div id="note"></div>
    <div class="card"><b>🎵 ${t("song")}</b>
      <input id="y_words" placeholder="${t("song_find")}"><button id="y_search">${t("search")}</button><div id="songs"></div>
      <details><summary>${t("link_alt")}</summary><input id="y_link" dir="ltr" placeholder="${t("yt_paste")}"><button id="y_send">${t("yt_send")}</button></details></div>
    <div class="card"><b>📻 ${t("radio")}</b>
      <select id="r_c"><option value="">${t("all_c")}</option></select>
      <input id="r_name" placeholder="${t("station")}"><button id="r_go">${t("search")}</button><div id="items"></div></div></div>`, backButton());
  $("back").onclick = leave;
  let names = null; try { names = new Intl.DisplayNames([lang], {type:"region"}); } catch(e){}
  countries.forEach(c => { const o = el("option","",names ? names.of(c) : c); o.value = c; $("r_c").append(o); });
  $("y_search").onclick = e => run(e.target, async()=>{
    const words = $("y_words").value.trim(), songs = $("songs");
    if (!words) return;
    songs.replaceChildren(el("p","","⏳"));
    let found;
    // رسالة الخطأ تظهر تحت زر البحث مباشرة
    try { found = await findSongs(words); } catch(x){ songs.replaceChildren(el("p","err",message(x))); return; }
    songs.replaceChildren(...found.map(s => {
      const b = el("button","alt song"), img = el("img"), text = el("span");
      img.src = s.img; text.append(el("b","",s.title), el("small","",s.by)); b.append(img, text);
      // يبعت الطلب ويرجع للمحادثة ليسمعوها وهم يدردشون
      b.onclick = ()=>run(b, async()=>{ await askPlay("song", s.title, s.id); showChat(); });
      return b;
    }));
    if (!found.length) songs.append(el("p","",t("no_res")));
  });
  $("y_words").onkeydown = e => { if (e.key==="Enter") $("y_search").click(); };
  $("y_send").onclick = e => run(e.target, async()=>{
    const id = videoId($("y_link").value);
    if (!id) throw new Error(t("yt_bad"));
    let title = "";
    try { title = (await (await fetch("https://www.youtube.com/oembed?format=json&url=https://youtu.be/"+id)).json()).title || ""; } catch(x){}
    await askPlay("song", title, id);
    $("y_link").value = "";
  });
  $("r_go").onclick = e => run(e.target, async()=>{
    const items = $("items"), list = await stations($("r_c").value, $("r_name").value.trim());
    items.replaceChildren(...list.map(s => {
      const b = el("button","alt",s.name.trim());
      b.onclick = ()=>run(b, ()=>askPlay("radio", s.name.trim(), s.url_resolved));
      return b;
    }));
    if (!list.length) items.append(el("p","",t("no_res")));
  });
}

let playing = null;
function stopPlayer(){ playing = null; $("player").replaceChildren(); $("player").hidden = true; }
function startPlayer(p){
  stopPlayer(); playing = p.id;
  const head = el("div","line"), close = el("button","alt","✕");
  head.append(el("b","",(p.kind==="radio"?"📻 ":"🎵 ")+p.title), close);
  close.onclick = ()=>{ const id = playing; stopPlayer(); rpc("answer_play",{p_id:id,p_status:"stopped"}).then(ping).catch(fail); };
  let media;
  if (p.kind==="radio"){ media = el("audio"); media.controls = true; media.autoplay = true; media.src = p.url; }
  else {
    // مشغل يوتيوب الرسمي، ظاهر بحجم لا يقل عن 200×200
    media = el("iframe"); media.allow = "autoplay; encrypted-media"; media.referrerPolicy = "strict-origin-when-cross-origin";
    media.src = "https://www.youtube.com/embed/"+encodeURIComponent(p.url)+"?autoplay=1&playsinline=1";
  }
  $("player").append(head, media); $("player").hidden = false;
}

// ===== النوافذ المنبثقة والأحداث (ما دام التطبيق مفتوحاً) =====
function popup(){
  const pop = el("div"), card = el("div","card");
  pop.id = "pop"; pop.append(card); document.body.append(pop);
  return {pop, card};
}
let watching = false;
async function checkExtra(){
  if (watching || !session || !couple || document.hidden) return;
  watching = true;
  const mine = couple.id;
  const same = () => couple && couple.id===mine;
  try {
    const p = (await api("/rest/v1/plays?select=*&couple_id=eq."+mine+"&order=id.desc&limit=1"))[0];
    if (!same()) return;
    const fresh = p && p.status==="accepted" && Date.now()-new Date(p.answered_at) < 3*3600000;
    if (playing && (!p || p.id!==playing || p.status!=="accepted")) stopPlayer();
    if (fresh && playing!==p.id) startPlayer(p);
    if (p && p.status==="pending" && p.sender!==session.uid && Date.now()-new Date(p.created_at) < 600000 && !$("pop")){
      const {pop, card} = popup();
      pop.dataset.play = p.id;
      card.append(el("b","",couple.partner_name+" "+t("wants_"+p.kind)), el("div","",p.title));
      for (const [label, cls, status] of [[t("yes"),"","accepted"],[t("no"),"alt","declined"]]){
        const b = el("button",cls,label);
        b.onclick = ()=>{ pop.remove(); rpc("answer_play",{p_id:p.id,p_status:status}).then(()=>{ ping(); checkExtra(); }).catch(fail); };
        card.append(b);
      }
    }
    const d = (await api("/rest/v1/drawings?select=*&couple_id=eq."+mine+"&sender=neq."+session.uid+"&seen_at=is.null&order=id.asc&limit=1"))[0];
    if (d && same() && !$("pop")){
      const img = el("img");
      await signed(img, d.path);
      await img.decode();
      if (same() && !$("pop")){
        const {pop, card} = popup();
        card.append(el("b","","🎨 "+couple.partner_name), img);
        const done = ()=>pop.remove();
        pop.onclick = done; setTimeout(done, 5000);
        await rpc("see_drawing",{p_id:d.id});
      }
    }
    const g = (await api("/rest/v1/gifts?select=*&recipient=eq."+session.uid+"&order=id.desc&limit=1"))[0];
    const key = "gift-"+session.uid;
    if (g && same() && !$("pop") && Number(localStorage.getItem(key)||0) < g.id){
      localStorage.setItem(key, g.id);
      const {pop, card} = popup(), big = el("div","face");
      big.append(giftView(g.kind));
      card.append(el("b","",t("new_gift")+" "+couple.partner_name), big);
      pop.onclick = ()=>pop.remove();
    }
    const u = await getUpset(), ukey = "upset-"+session.uid;
    if (u && same() && !$("pop") && u.user_id!==session.uid && localStorage.getItem(ukey)!==u.since){
      localStorage.setItem(ukey, u.since);
      const {pop, card} = popup();
      card.append(el("b","","💔 "+couple.partner_name+" "+t("up_other")), el("p","",t("up_rules")), el("button","",t("close")));
      pop.onclick = ()=>pop.remove();
    }
  } catch(e){ /* نعيد المحاولة بعد قليل */ }
  finally { watching = false; }
}
setInterval(()=>{
  if (!session || !couple){ if (playing) stopPlayer(); return; }
  checkExtra();
}, 5000);

route();
