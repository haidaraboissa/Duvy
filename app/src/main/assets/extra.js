// مزعوج منك، الهدايا، الرسمة، الراديو والأغاني
Object.assign(T.ar, {gifts:"الهدايا",draw:"من إيدي لقلبك",music:"راديو وأغاني",upset:"مزعوج منك",loc_t:"موقعي",
  send_gift:"اختار هدية وابعتها",gift_sent:"انبعتت الهدية 💝",box:"صندوقي",pick_show:"اكبس على هدية لتظهر بالواجهة",test_free:"بالنسخة التجريبية الهدايا بلا دفع",g_love:"بحبك",g_miss:"اشتقتلك",new_gift:"إلك هدية من",
  eraser:"ممحاة",undo:"تراجع",clear:"مسح",word:"اكتب كلمة",put:"ضيفها",send_draw:"أرسلها",draw_left:"المتبقي لك اليوم",draw_sent:"وصلت من إيدك لقلبه 💌",draw_limit:"خلصت المرتين لليوم",draw_hint:"تظهر لشريكك خمس ثوانٍ عند فتحه التطبيق",
  up_on:"أنا مزعوج منك كتير",up_off:"خلص، ما عاد مزعوج 💞",up_mine:"إنت بحالة مزعوج منك",up_other:"فات بحالة مزعوج منك كتير",up_rules:"طول ما الحالة شغالة، لكل واحد: رسالتين وصورة بالساعة، ومقطع صوت ومقطع فيديو باليوم. وبتوصلكم ذكرى حلوة مرتين باليوم.",up_limit:"وصلت للحد المسموح بحالة مزعوج منك",
  m_title:"تذكروا… 💗",m_chat:"من حديثكم",m_photo:"صورة بعتها",m_nudges:"أكتر يوم اشتقتوا لبعض",m_times:"مرة",m_time:"أكتر يوم حكيتوا فيه، تقريباً",m_min:"دقيقة",m_song:"غنية اختارها",
  radio:"راديو",song:"أغنية خاصة",all_c:"كل البلاد",search:"بحث",station:"اسم المحطة (اختياري)",no_res:"ما في نتائج",yt_find:"دوّر بيوتيوب",yt_paste:"الصق رابط الأغنية من يوتيوب",yt_send:"اهدي الأغنية",yt_bad:"الرابط مو صحيح",asked:"انبعت الطلب، ناطرين الموافقة",wants_radio:"بدو تسمعوا راديو",wants_song:"مهديك أغنية",yes:"موافق",no:"لا"});
Object.assign(T.en, {gifts:"Gifts",draw:"From me to you",music:"Radio & songs",upset:"Upset with you",loc_t:"My location",
  send_gift:"Pick a gift to send",gift_sent:"Gift sent 💝",box:"My box",pick_show:"Tap a gift to show it on the home screen",test_free:"Gifts are free in the test version",g_love:"Love you",g_miss:"Miss you",new_gift:"A gift from",
  eraser:"Eraser",undo:"Undo",clear:"Clear",word:"Write a word",put:"Add",send_draw:"Send",draw_left:"Left today",draw_sent:"Drawing sent 🎨",draw_limit:"Both drawings used today",draw_hint:"Your partner sees it for 5 seconds on opening the app",
  up_on:"I am really upset with you",up_off:"I'm not upset anymore 💞",up_mine:"You are in upset mode",up_other:"is really upset with you",up_rules:"While on, each of you can send 2 messages and 1 photo per hour, 1 audio and 1 video per day. You both get a sweet memory twice a day.",up_limit:"Limit reached in upset mode",
  m_title:"Remember… 💗",m_chat:"From your chat",m_photo:"A photo sent by",m_nudges:"The day you missed each other most",m_times:"times",m_time:"Your longest chat day, about",m_min:"minutes",m_song:"A song chosen by",
  radio:"Radio",song:"A song for you",all_c:"All countries",search:"Search",station:"Station name (optional)",no_res:"No results",yt_find:"Search YouTube",yt_paste:"Paste the YouTube link",yt_send:"Dedicate song",yt_bad:"Invalid link",asked:"Request sent, waiting",wants_radio:"wants to listen to the radio together",wants_song:"dedicated a song to you",yes:"Accept",no:"No"});

const GIFTS = {heart:"💖",kiss:"💋",bear:"🧸",rose:"🌹",letter:"💌",bouquet:"💐",love:"g_love",miss:"g_miss"};
GIFT_SVG.forEach(k => GIFTS[k] = "svg:"+k);
Object.keys(GIFT_EMOJI).forEach(k => GIFTS[k] = GIFT_EMOJI[k]);
for (let i = 1; i <= GIFT_WORDS; i++) GIFTS["w"+i] = "g_w"+i;
const isWord = k => (GIFTS[k]||"").startsWith("g_");
const icon = html => { const s = el("span","gi"); s.innerHTML = html; return s; };
function giftView(kind){
  if (!GIFT_IMG[kind] && kind.startsWith("f_") && HEADS[kind.slice(2)]){ const s = el("span"); s.innerHTML = flowerIcon(kind.slice(2)); s.title = t(kind); return s; }
  if (GIFT_IMG[kind]){ const g = el("span","gi"); g.append(giftImg(kind)); return g; }
  const v = GIFTS[kind] || "🎁";
  if (v.startsWith("svg:")) return icon(GIFT_ART[v.slice(4)]);
  return v.startsWith("g_") ? el("span","wtxt",t(v)) : icon(v);
}
const giftLabel = kind => isWord(kind) ? "" : kind.startsWith("f_") ? t(kind) : (T[lang]["gk_"+kind] ? t("gk_"+kind) : "");
const nameOf = id => id===session.uid ? me.name : (typeof friendGroup!=="undefined" && friendGroup ? friendName(id) : couple.partner_name);
const backButton = () => `<button id="back">${t("back")}</button>`;
const signed = (img, path) => api("/storage/v1/object/sign/media/"+path, {json:{expiresIn:3600}})
  .then(r => img.src = CONFIG.url + "/storage/v1" + r.signedURL);

// ===== الهدايا =====
function showGifts(){
  back = showHome;
  screen(t("gifts"), `<div class="page"><b>${t("send_gift")}</b><small id="wallet"></small><div class="gifts" id="shop"></div><div id="note"></div>
    <small>${t("test_free")}</small><b>${t("box")}</b><small>${t("pick_show")}</small><div class="gifts" id="mybox"></div>
    <label class="check"><input id="g_hide" type="checkbox">${t("hide_gift")}</label></div>`, backButton());
  $("back").onclick = showHome;
  $("g_hide").checked = !!localStorage.getItem("hideGift");
  $("g_hide").onchange = ()=>{ $("g_hide").checked ? localStorage.setItem("hideGift","1") : localStorage.removeItem("hideGift"); };
  const mybox = $("mybox");
  const load = async()=>{
    const rows = await api("/rest/v1/gifts?select=*&recipient=eq."+session.uid+"&order=id.desc&limit=200");
    mybox.replaceChildren(...rows.map(g => {
      const b = el("button","gift"+(g.featured?" on":""));
      b.append(giftCard(g.kind)); const lbl = giftLabel(g.kind); if (lbl) b.append(el("small","",lbl));
      b.onclick = ()=>run(b, async()=>{ await rpc("feature_gift",{p_id:g.id}); await load(); });
      return b;
    }));
    if (!rows.length) mybox.append(el("small","",t("none")));
  };
  const shop = $("shop");
  // هدايا VIP: التاج والجوهرة بالدفع لاحقاً، والباقي بنقاط الأزهار
  const VIP_PAID = ["crown","gem"], VIP_POINTS = ["moon","star","lock","key","miss","bear","ring","sun"];
  let wallet = {points:0, price:200};
  const refreshWallet = ()=>{ const w = $("wallet"); if (w) w.textContent = "⭐ "+t("gd_points")+": "+wallet.points; };
  const offer = kind => {
    const b = el("button","gift");
    b.append(giftCard(kind)); const lbl = giftLabel(kind); if (lbl) b.append(el("small","",lbl));
    if (giftBlocked(kind)) b.append(el("small","vipcost","💳 "+t("gift_paid")));
    else if (VIP_POINTS.includes(kind)) b.append(el("small","vipcost","⭐ "+wallet.price));
    b.onclick = giftBlocked(kind) ? ()=>{ $("note").textContent = t("gift_paid_note"); }
      : ()=>run(b, async()=>{
        if (VIP_POINTS.includes(kind) && !(await askBox(t("gift_spend").replace("{n}", wallet.price)))) return;
        await rpc("send_gift",{p_kind:kind}); ping(); $("note").textContent = t("gift_sent"); playFx(kind);
        if (VIP_POINTS.includes(kind)){ wallet.points = Math.max(0, wallet.points - wallet.price); refreshWallet(); }
      });
    return b;
  };
  // الترتيب: الصور أولاً ثم العبارات، وداخل كل قسم الإطار الزهري ثم الأزرق ثم الليلي
  const RANK = {pink:0, sky:1, night:2};
  const renderShop = kinds => {
    const order = kinds.map((k,i) => [k, i]).sort((x,y) => (isWord(x[0])-isWord(y[0])) || (RANK[giftFrame(x[0])]-RANK[giftFrame(y[0])]) || (x[1]-y[1]));
    shop.replaceChildren(...order.map(([k]) => offer(k)));
  };
  const base = Object.keys(GIFTS);
  renderShop(base);
  // أزهار الحديقة المقطوفة
  rpc("garden_get").then(g => { if (shop.isConnected && g){ wallet = {points:g.points||0, price:g.vip_price||200}; refreshWallet(); renderShop(base.concat(Object.keys(g.harvested).map(id => "f_"+id))); } }).catch(()=>{});
  load().catch(fail);
  if (typeof batteryCard === "function" && location.host === "appassets.duvy") $("shop").parentElement.append(batteryCard());
}

// ===== من إيدي لقلبك =====
// ثلاث طبقات: الصورة تحت، ثم الرسم والبصمات، ثم الكتابة فوق (تبقى قابلة للتعديل حتى الإرسال)
function showDraw(opts){
  opts = opts && typeof opts.send === "function" ? opts : {};
  const home = opts.back || showHome;
  back = home;
  screen(t("draw"), `<div class="page">
    <canvas id="pad" width="600" height="750"></canvas>
    <div class="line"><button class="alt" id="d_kiss">${t("kiss")}</button><button class="alt" id="d_heart">${t("heart_btn")}</button><button class="alt" id="d_photo">🖼️ ${t("photo_add")}</button></div>
    <small id="k_hint" hidden></small>
    <div id="d_pbox" hidden><label>${t("opacity")}<input type="range" id="d_alpha" min="10" max="100"></label><button class="alt" id="d_pdel">${t("photo_del")}</button></div>
    <input type="file" id="d_file" accept="image/*" hidden>
    <div class="colors" id="colors"></div>
    <div class="line"><button class="alt" id="d_er">${t("eraser")}</button><button class="alt" id="d_un">${t("undo")}</button><button class="alt" id="d_cl">${t("clear")}</button></div>
    <div class="line"><input id="d_word" maxlength="30" placeholder="${t("word")}"><button class="alt" id="d_put">${t("put")}</button></div>
    <div id="d_tbox" class="card" hidden><small>${t("txt_hint")}</small><label>${t("txt_size")}<input type="range" id="d_size" min="24" max="200"></label>
      <div class="line"><button id="d_ok">${t("done")}</button><button class="alt" id="d_tdel">${t("remove")}</button></div></div>
    <div class="draw-send"><button id="d_send">${t("send_draw")}</button><small>${t("draw_hint")}</small><div id="note"></div></div></div>`, backButton());
  $("back").onclick = home;
  const pad = $("pad"), g = pad.getContext("2d"), W = pad.width, H = pad.height, history = [];
  const ink = el("canvas"); ink.width = W; ink.height = H;
  const k = ink.getContext("2d");
  let photo = null, alpha = .45, texts = [], chosen = null, drag = null;
  let color = "#e91e63", erasing = false, drawing = false, used = false, stamp = null;

  function render(outline = true){
    g.fillStyle = "#fff"; g.fillRect(0,0,W,H);
    if (photo){
      const f = Math.min(W/photo.width, H/photo.height), w = photo.width*f, h = photo.height*f;
      g.globalAlpha = alpha; g.drawImage(photo, (W-w)/2, (H-h)/2, w, h); g.globalAlpha = 1;
    }
    g.drawImage(ink, 0, 0);
    g.textAlign = "center"; g.textBaseline = "middle";
    texts.forEach(x => {
      g.font = `bold ${x.size}px sans-serif`; g.fillStyle = x.color; g.fillText(x.text, x.x, x.y);
      if (outline && x===chosen){
        const w = g.measureText(x.text).width;
        g.save(); g.setLineDash([10,8]); g.lineWidth = 3; g.strokeStyle = "#7a0e2e";
        g.strokeRect(x.x-w/2-8, x.y-x.size*.7, w+16, x.size*1.4); g.restore();
      }
    });
  }
  const snap = ()=>{
    history.push({ink:k.getImageData(0,0,W,H), texts:texts.map(x => ({...x})), photo, alpha});
    if (history.length>15) history.shift();
  };
  const panels = ()=>{
    $("d_pbox").hidden = !photo; $("d_alpha").value = Math.round(alpha*100);
    $("d_tbox").hidden = !chosen; if (chosen) $("d_size").value = chosen.size;
  };
  const choose = x => { chosen = x; panels(); render(); };
  const setStamp = kind => {
    stamp = kind;
    $("d_kiss").classList.toggle("on", kind==="kiss"); $("d_heart").classList.toggle("on", kind==="heart");
    $("k_hint").hidden = !kind; if (kind) $("k_hint").textContent = t(kind+"_hint");
  };
  const eraser = on => { erasing = on; $("d_er").classList.toggle("on", on); };
  const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width, (e.clientY-r.top)*H/r.height]; };
  const textAt = (x,y) => [...texts].reverse().find(item => {
    g.font = `bold ${item.size}px sans-serif`;
    return Math.abs(x-item.x) <= g.measureText(item.text).width/2+15 && Math.abs(y-item.y) <= item.size*.7+10;
  });

  $("d_kiss").onclick = ()=>{ eraser(false); choose(null); setStamp(stamp==="kiss" ? null : "kiss"); };
  $("d_heart").onclick = ()=>{ eraser(false); choose(null); setStamp(stamp==="heart" ? null : "heart"); };
  $("d_photo").onclick = ()=>$("d_file").click();
  $("d_file").onchange = ()=>run(null, async()=>{
    const f = $("d_file").files[0]; $("d_file").value = "";
    if (!f) return;
    const img = await loadImage(f);
    if (!pad.isConnected) return;
    snap(); photo = img; alpha = .45; used = true; panels(); render();
  });
  $("d_alpha").oninput = ()=>{ alpha = Number($("d_alpha").value)/100; render(); };
  $("d_pdel").onclick = ()=>{ snap(); photo = null; panels(); render(); };

  pad.onpointerdown = e => {
    const [x,y] = at(e), hit = textAt(x,y);
    if (hit){
      pad.setPointerCapture(e.pointerId); snap();
      drag = {item:hit, dx:hit.x-x, dy:hit.y-y}; choose(hit); return;
    }
    // لمسة خارج الكتابة المحددة تلغي تحديدها فقط
    if (chosen){ choose(null); return; }
    if (stamp){
      snap(); used = true;
      const touch = Math.max(e.width||0, e.height||0), size = Math.min(300, Math.max(150, touch*4));
      if (stamp==="kiss") lips(k, x, y, size); else stampHeart(k, x, y, size, color);
      render(); return;
    }
    pad.setPointerCapture(e.pointerId); snap(); drawing = used = true;
    k.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    k.strokeStyle = color; k.lineWidth = erasing ? 40 : 9; k.lineCap = k.lineJoin = "round";
    k.beginPath(); k.moveTo(x,y); k.lineTo(x+.1,y); k.stroke(); render();
  };
  pad.onpointermove = e => {
    const [x,y] = at(e);
    if (drag){
      drag.item.x = Math.min(W, Math.max(0, x+drag.dx)); drag.item.y = Math.min(H, Math.max(0, y+drag.dy)); render();
    } else if (drawing){ k.lineTo(x,y); k.stroke(); render(); }
  };
  pad.onpointerup = pad.onpointercancel = ()=>{ drawing = false; drag = null; k.globalCompositeOperation = "source-over"; };

  ["#e91e63","#d50000","#ff9100","#ffd600","#00c853","#00b0ff","#304ffe","#aa00ff","#111111","#ffffff"].forEach(c => {
    const b = el("button","dot"); b.style.background = c;
    if (c==="#ffffff") b.style.borderColor = "#bbb";
    b.onclick = ()=>{
      color = c;
      if (chosen){ snap(); chosen.color = c; render(); } else eraser(false);
    };
    $("colors").append(b);
  });
  $("d_er").onclick = ()=>{ setStamp(null); choose(null); eraser(!erasing); };
  $("d_un").onclick = ()=>{
    const last = history.pop(); if (!last) return;
    k.putImageData(last.ink,0,0); texts = last.texts; photo = last.photo; alpha = last.alpha;
    chosen = null; panels(); render();
  };
  $("d_cl").onclick = ()=>{ snap(); k.clearRect(0,0,W,H); texts = []; photo = null; used = false; choose(null); };
  $("d_put").onclick = ()=>{
    const w = $("d_word").value.trim(); if (!w) return;
    snap(); used = true; setStamp(null); eraser(false);
    const item = {text:w, x:W/2, y:H/2, size:64, color};
    texts.push(item); $("d_word").value = ""; choose(item);
  };
  $("d_size").oninput = ()=>{ if (chosen){ chosen.size = Number($("d_size").value); render(); } };
  $("d_ok").onclick = ()=>choose(null);
  $("d_tdel").onclick = ()=>{ snap(); texts = texts.filter(x => x!==chosen); choose(null); };
  render();

  const count = async()=>{
    const n = await (opts.left ? opts.left() : rpc("drawings_left")); if (!pad.isConnected) return;
    $("note").textContent = n ? t("draw_left")+": "+n : t("draw_limit");
    $("d_send").disabled = !n;
  };
  $("d_send").onclick = () => {
    if (!used || (!texts.length && !photo && !k.getImageData(0,0,W,H).data.some(v => v))) return;
    run($("d_send"), async()=>{
      if (!await (opts.left ? opts.left() : rpc("drawings_left"))) throw new Error("DRAW_LIMIT");
      choose(null); render(false);
      let path = null;
      if (!opts.send){
        const blob = await new Promise(ok => pad.toBlob(ok, "image/png"));
        path = `${couple.id}/draw-${crypto.randomUUID()}.png`;
        await api("/storage/v1/object/media/"+path, {method:"POST", body:blob, headers:{"Content-Type":"image/png"}});
      }
      // نسخة مصغرة ليعرضها موبايل الشريك والتطبيق مسكر
      const small = el("canvas"); small.width = 480; small.height = 600;
      small.getContext("2d").drawImage(pad, 0, 0, 480, 600);
      if (opts.send) await opts.send(small.toDataURL("image/jpeg", .75));
      else { await rpc("send_drawing", {p_path:path, p_preview:small.toDataURL("image/jpeg", .75)}); ping(); }
      history.length = 0; k.clearRect(0,0,W,H); texts = []; photo = null; used = false; panels(); render();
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
    m.rows.forEach(r => card.append(el("div","said", nameOf(r.sender)+": "+(r.kind==="text" ? (heardText(r.body) || r.body) : "📎 "+(r.body||"")))));
  } else if (m.type==="photo"){
    const img = el("img"); signed(img, m.path).catch(()=>{});
    card.append(el("small","",t("m_photo")+" "+nameOf(m.sender)+" · "+date(m.at)), img);
    if (m.caption) card.append(el("div","said",m.caption));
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
    button.onclick = async ()=>{
      if (!u && !(await askBox(t("up_on")+"؟"))) return;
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
// أندرويد يعيد الأغنية المختارة من يوتيوب، فتُرسل ونرجع للمحادثة لنسمعها ونحن ندردش
window.songPicked = (id, title) => {
  if (!couple) return;
  showChat();
  askPlay("song", title, id).catch(fail);
};
async function askPlay(kind, title, url){
  await rpc("ask_play", {p_kind:kind, p_title:title.slice(0,120) || t(kind), p_url:url});
  ping(); if ($("note")) $("note").textContent = t("asked");
}
function showMusic(from){
  const leave = typeof from==="function" ? from : showHome;
  back = leave;
  const countries = ["SY","LB","JO","EG","SA","AE","IQ","MA","DZ","TR","FR","DE","ES","BR","PT","US","GB","CN"];
  screen(t("music"), `<div class="page"><div id="note"></div>
    <button id="y_find">${t("find_song")}</button>
    <div class="card"><b>📻 ${t("radio")}</b>
      <select id="r_c"><option value="">${t("all_c")}</option></select>
      <input id="r_name" placeholder="${t("station")}"><button id="r_go">${t("search")}</button><div id="items"></div></div></div>`, backButton());
  $("back").onclick = leave;
  let names = null; try { names = new Intl.DisplayNames([lang], {type:"region"}); } catch(e){}
  countries.forEach(c => { const o = el("option","",names ? names.of(c) : c); o.value = c; $("r_c").append(o); });
  $("y_find").onclick = ()=>{
    if (native({cmd:"song", send:t("song_send"), hint:t("song_hint")}) !== "ok") $("note").textContent = t("song_phone");
  };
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
  head.append(p.kind==="radio" ? radioTicker(p.title) : el("b","","🎵 "+p.title), close);
  close.onclick = ()=>{ const id = playing; stopPlayer(); rpc("answer_play",{p_id:id,p_status:"stopped"}).then(ping).catch(fail); };
  let media;
  if (p.kind==="radio"){ media = el("audio"); media.controls = false; media.hidden = true; media.autoplay = true; media.src = p.url; }
  else {
    // مشغل يوتيوب الرسمي، ظاهر بحجم لا يقل عن 200×200
    media = el("iframe"); media.allow = "autoplay; encrypted-media"; media.referrerPolicy = "strict-origin-when-cross-origin";
    media.src = "https://www.youtube.com/embed/"+encodeURIComponent(p.url)+"?autoplay=1&playsinline=1&enablejsapi=1";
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
function toast(text, go = showChat){
  document.querySelectorAll(".toast").forEach(x=>x.remove());
  const box = el("button","toast",text);
  box.onclick = ()=>{ box.remove(); go(); };
  document.body.append(box); setTimeout(()=>box.remove(), 6000);
}
// رسالة جديدة والتطبيق مفتوح على شاشة غير المحادثة
async function newMessage(mine){
  const m = (await api("/rest/v1/messages?select=id,body&couple_id=eq."+mine+"&sender=neq."+session.uid+"&order=id.desc&limit=1"))[0];
  if (!m || !couple || couple.id!==mine) return;
  const key = "seen-"+mine, last = Number(localStorage.getItem(key)||0);
  if (m.id <= last) return;
  localStorage.setItem(key, m.id);
  if (last && !document.getElementById("list")) toast(t(MAP.test(m.body||"") ? "got_loc" : "got_msg"));
}
async function checkExtra(){
  if (watching || !session || !couple || document.hidden) return;
  watching = true;
  const mine = couple.id;
  const same = () => couple && couple.id===mine;
  try {
    await newMessage(mine);
    // قبل تشغيل ملف 0.8 تفشل هذه وحدها ولا توقف الباقي
    await checkNew(mine).catch(()=>{});
    await checkGames(mine).catch(()=>{});
    await checkOccasions(mine).catch(()=>{});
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
        pop.onclick = done; setTimeout(done, 60000);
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
