// 0.30: هدايا ورسم ورسائل مستقبلية لصديق محدد
Object.assign(T.ar, {"fr_gift": "هدية", "fr_draw": "رسم", "fr_letter": "رسالة للمستقبل", "fr_letters_t": "رسائل المستقبل", "fr_letter_ph": "اكتب رسالتك…", "fr_letter_when": "تنفتح بتاريخ", "fr_letter_send": "خبّيها", "fr_letter_saved": "انحفظت 💌 بتوصل بوقتها", "fr_letter_locked": "🔒 مقفلة حتى {d}", "fr_letter_from": "من {n}", "fr_letter_to": "إلى {n}", "fr_letter_pending": "بتنفتح {d}", "fr_ping_gift": "🎁 {n} بعتلك هدية", "fr_ping_draw": "🖼️ {n} بعتلك رسمة", "fr_ping_letter": "💌 انفتحت رسالة من {n}", "fr_draw_gone": "الرسمة انحذفت (بتنحفظ أسبوعين)", "fr_letter_none": "ما في رسائل مع هالصديق"});
Object.assign(T.en, {"fr_gift": "Gift", "fr_draw": "Drawing", "fr_letter": "Future letter", "fr_letters_t": "Future letters", "fr_letter_ph": "Write your letter…", "fr_letter_when": "Opens on", "fr_letter_send": "Seal it", "fr_letter_saved": "Saved 💌 it will arrive on time", "fr_letter_locked": "🔒 Locked until {d}", "fr_letter_from": "From {n}", "fr_letter_to": "To {n}", "fr_letter_pending": "Opens {d}", "fr_ping_gift": "🎁 {n} sent you a gift", "fr_ping_draw": "🖼️ {n} sent you a drawing", "fr_ping_letter": "💌 A letter from {n} just opened", "fr_draw_gone": "The drawing was deleted (kept for two weeks)", "fr_letter_none": "No letters with this friend"});

// ===== هدية لصديق =====
function showFriendGift(withId){
  back = showFriendsHome;
  screen(t("fr_gift") + " · " + friendName(withId), `<div class="page"><b>${t("send_gift")}</b><small id="wallet"></small><div class="gifts" id="shop"></div><div id="note"></div><div id="err"></div></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const shop = $("shop");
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
        try { await rpc("send_friend_gift", {p_to:withId, p_kind:kind}); } catch(x){ throw new Error(frErr(x)); }
        $("note").textContent = t("gift_sent"); playFx(kind);
        if (VIP_POINTS.includes(kind)){ wallet.points = Math.max(0, wallet.points - wallet.price); refreshWallet(); }
      });
    return b;
  };
  const RANK = {pink:0, sky:1, night:2};
  const renderShop = kinds => {
    const order = kinds.map((k,i) => [k, i]).sort((x,y) => (isWord(x[0])-isWord(y[0])) || (RANK[giftFrame(x[0])]-RANK[giftFrame(y[0])]) || (x[1]-y[1]));
    shop.replaceChildren(...order.map(([k]) => offer(k)));
  };
  const base = Object.keys(GIFTS);
  renderShop(base);
  rpc("garden_get").then(g => { if (shop.isConnected && g){ wallet = {points:g.points||0, price:g.vip_price||200}; refreshWallet(); renderShop(base.concat(Object.keys(g.harvested).map(id => "f_"+id))); } }).catch(()=>{});
}

// ===== رسم لصديق: نفس محرر الحبيب مع إرسال النسخة المصغرة =====
function showFriendDraw(withId){
  showDraw({
    back: showFriendsHome,
    left: ()=>rpc("friend_drawings_left"),
    send: preview => rpc("send_friend_drawing", {p_to:withId, p_preview:preview}).catch(x => { throw new Error(frErr(x)); })
  });
}

// ===== رسالة للمستقبل لصديق =====
function showFriendLetters(withId){
  back = showFriendsHome;
  screen(t("fr_letters_t") + " · " + friendName(withId), `<div class="page fr-mem">
    <textarea id="fl_body" maxlength="4000" rows="5" placeholder="${t("fr_letter_ph")}"></textarea>
    <label>${t("fr_letter_when")}<input type="datetime-local" id="fl_when"></label>
    <button id="fl_send">${t("fr_letter_send")}</button><div id="note"></div><div id="err"></div><div id="fl_list"></div></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const soon = new Date(Date.now() + 3600000); soon.setMinutes(soon.getMinutes() - soon.getTimezoneOffset());
  $("fl_when").value = soon.toISOString().slice(0,16);
  const fmt = d => new Date(d).toLocaleString(lang, {year:"numeric", month:"short", day:"numeric", hour:"2-digit", minute:"2-digit"});
  const draw = async()=>{
    const data = await rpc("friend_letters_list"), box = $("fl_list"); if (!box) return;
    box.replaceChildren();
    const rows = [...data.received.filter(l => l.sender === withId).map(l => ({...l, mine:false})), ...data.sent.filter(l => l.recipient === withId).map(l => ({...l, mine:true}))]
      .sort((a,b) => new Date(b.open_at) - new Date(a.open_at));
    if (!rows.length) box.append(el("p","",t("fr_letter_none")));
    rows.forEach(l => {
      const c = el("div","card");
      const open = new Date(l.open_at) <= new Date(data.now);
      c.append(el("small","", (l.mine ? t("fr_letter_to").replace("{n}", friendName(withId)) : t("fr_letter_from").replace("{n}", friendName(withId))) + " · " + (open ? fmt(l.open_at) : t(l.mine ? "fr_letter_pending" : "fr_letter_locked").replace("{d}", fmt(l.open_at)))));
      if (l.body) c.append(el("div","", l.body));
      if (l.mine){ const d = el("button","faded", t("fr_del")); d.onclick = ()=>run(d, async()=>{ await rpc("friend_letter_delete", {p_id:l.id}); await draw(); }); c.append(d); }
      box.append(c);
    });
  };
  $("fl_send").onclick = e => run(e.target, async()=>{
    const body = $("fl_body").value.trim(), when = $("fl_when").value; if (!body || !when) return;
    try { await rpc("send_friend_letter", {p_to:withId, p_body:body, p_open_at:new Date(when).toISOString()}); } catch(x){ throw new Error(frErr(x)); }
    $("fl_body").value = ""; $("note").textContent = t("fr_letter_saved"); await draw();
  });
  draw().catch(fail);
}

// عرض الهدية والرسمة داخل فقاعة الدردشة
function friendBubbleBody(m){
  if (["image","video","audio","file"].includes(m.kind) && m.media_path){
    const row = {...m, media_local:true, media_taken_at:null};
    if (m.kind === "file") return fileCard(row, "friend_media_ack");
    const w = el("div"), node = document.createElement(m.kind === "image" ? "img" : m.kind);
    if (m.kind !== "image"){ node.controls = true; node.preload = "metadata"; }
    node.style.cssText = "max-width:100%;border-radius:12px;display:block"; w.append(node);
    loadMedia(row, node, "friend_media_ack");
    if (m.body) w.append(el("small","",m.body));
    return w;
  }
  if (m.kind === "gift"){
    const w = el("div","fr-gift"); w.append(giftCard(m.body)); if (FX_KINDS.includes(m.body)){ w.style.cursor = "pointer"; w.onclick = ()=>playFx(m.body); fxAuto(m); } const lbl = giftLabel(m.body); if (lbl) w.append(el("small","",lbl)); return w;
  }
  if (m.kind === "drawing"){
    const img = el("img","fr-draw"); img.alt = "🖼️"; img.style.cssText = "max-width:100%;border-radius:12px;display:block";
    rpc("friend_drawing_get", {p_id:Number(m.body)}).then(src => { if (src) img.src = src; else img.replaceWith(el("small","",t("fr_draw_gone"))); }).catch(()=>{});
    return img;
  }
  return null;
}

(()=>{ const st = document.createElement("style"); st.textContent = `.fr-gift{display:flex;flex-direction:column;align-items:center;gap:2px}.fr-gift .gi,.fr-gift img{max-width:72px;max-height:72px}`; document.head.append(st); })();

// إرفاق وصوت: نفس أدوات الحبيب، والإرسال لمسار المجموعة
function bindFriendMedia(withId, list){
  async function sendFile(blob, mime, caption){
    const major = mime.split("/")[0], kind = ["image","video","audio"].includes(major) ? major : "file";
    if (kind === "image") blob = await shrinkImage(blob);
    if (blob.size > MEDIA_MAX) throw new Error(t("big25"));
    const name = blob.name || "";
    const ext = ((name.includes(".") ? name.split(".").pop() : mime.split("/")[1]) || "bin").split(";")[0].replace(/[^a-z0-9]/gi,"").slice(0,8) || "bin";
    const path = `f/${friendGroup.id}/${crypto.randomUUID()}.${ext}`;
    await mediaPut(path, blob, name);
    await api("/storage/v1/object/media/"+path, {method:"POST", body:blob, headers:{"Content-Type":(blob.type||mime).split(";")[0] || "application/octet-stream"}});
    try { await rpc("send_friend_media", {p_to:withId, p_kind:kind, p_path:path, p_caption: kind === "file" ? (name||"file").slice(0,200) : caption || null}); }
    catch(x){ throw new Error(frErr(x)); }
    list.scrollTop = list.scrollHeight;
  }
  let fileMode = "gal";
  $("attach").onclick = async()=>{
    const pick = await attachMenu();
    if (pick === "cam"){
      const shot = await cameraShot();
      if (shot && list.isConnected) run($("attach"), async()=>{
        const caption = await askCaption(shot);
        if (caption !== null && list.isConnected) await sendFile(shot, "image/jpeg", caption);
      });
    } else if (pick){ fileMode = pick; $("file").accept = pick === "file" ? "*/*" : "image/*,video/*,audio/*"; $("file").click(); }
  };
  $("file").onchange = () => run($("attach"), async()=>{
    const f = $("file").files[0]; $("file").value = "";
    if (!f) return;
    if (f.size > MEDIA_MAX) throw new Error(t("big25"));
    if (fileMode === "file" || !f.type.startsWith("image/")) return sendFile(f, f.type || "application/octet-stream");
    const caption = await askCaption(f);
    if (caption !== null && list.isConnected) await sendFile(f, f.type, caption);
  });
  let rec = null;
  $("mic").onclick = () => run(null, async()=>{
    if (rec){ rec.stop(); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); } catch(e){ throw new Error(t("mic")); }
    const chunks = [], r = new MediaRecorder(stream);
    r.ondataavailable = e => chunks.push(e.data);
    r.onstop = () => {
      rec = null; stream.getTracks().forEach(x=>x.stop());
      if (!list.isConnected) return;
      $("mic").classList.remove("rec");
      const type = "audio/" + ((r.mimeType||"audio/webm").split("/")[1]);
      run($("mic"), ()=>sendFile(new Blob(chunks,{type}), type));
    };
    r.start(); rec = r; $("mic").classList.add("rec");
    setTimeout(()=>{ if (r.state === "recording") r.stop(); }, 120000);
  });
}

// ===== اشتقتلك + لمسة قلب لصديق =====
function showFriendNudges(withId){
  back = showFriendsHome;
  screen(t("nudges") + " · " + friendName(withId), `<div class="page"><div class="poke">👉<span>❤️</span></div>
    <select id="style"><option value="notify">${t("as_notify")}</option><option value="alert">${t("as_alert")}</option></select>
    <button id="poke">👉❤️ ${t("fr_miss")}</button><button class="alt" id="touch">💗 ${t("fr_touch")}</button><div id="note"></div></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const item = (btn, kind, body) => btn.onclick = ()=>run(btn, async()=>{
    try { await rpc("send_friend_item", {p_kind:kind, p_to:withId, p_body:body ? body() : null}); } catch(x){ throw new Error(frErr(x)); }
    if (kind === "touch" && typeof burst === "function") burst();
    $("note").textContent = t("sent");
  });
  item($("poke"), "nudge", ()=>$("style").value);
  item($("touch"), "touch");
}
