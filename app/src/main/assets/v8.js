// 0.8: لامست قلبي، رسالة بالمستقبل، الذكريات
Object.assign(T.ar, {touch:"لامست قلبي",touch_soon:"استنى شوي قبل ما تلمس قلبه مرة تانية",
  letters:"رسالة بالمستقبل",l_text:"اكتب شي يوصل بوقته…",l_voice:"🎤 سجّل صوت",l_stop:"⏹️ خلصت",l_ready:"التسجيل جاهز ✓",l_drop:"احذف التسجيل",
  l_day:"يوم الوصول",l_hour:"الساعة",l_send:"خبيها لوقتها",l_saved:"تخبّت 💌 بتوصل بوقتها",l_need:"اكتب رسالة أو سجّل صوت، واختار اليوم والساعة",letter_time:"اختار وقت بالمستقبل",
  l_inbox:"وصلتك",l_mine:"مخبّاية منك",l_by:"كتبها لك {n}",l_ago:"من {a}",l_arrive:"بتوصل",l_arrived:"وصلت",l_now:"أقل من ساعة",a_hours:"{n} ساعة",a_days:"{n} يوم",got_letter:"💌 وصلتك رسالة من الماضي",
  memories:"الذكريات",mem_add:"⭐ للذكريات",mem_added:"⭐ انضافت للذكريات",mem_none:"لسا ما في ذكريات. اختار رسالة بالمحادثة واكبس «للذكريات»",mem_gift:"هدية من",mem_photo:"صورة من",mem_saved:"⭐ من",mem_remove:"شيلها من الذكريات",more:"أقدم"});
Object.assign(T.en, {touch:"You touched my heart",touch_soon:"Wait a moment before touching again",
  letters:"Future letter",l_text:"Write something for later…",l_voice:"🎤 Record voice",l_stop:"⏹️ Done",l_ready:"Recording ready ✓",l_drop:"Delete recording",
  l_day:"Arrival day",l_hour:"Time",l_send:"Keep it for later",l_saved:"Saved 💌 it will arrive on time",l_need:"Write or record something, then pick day and time",letter_time:"Pick a time in the future",
  l_inbox:"Received",l_mine:"Waiting, from you",l_by:"{n} wrote this to you",l_ago:"{a} ago",l_arrive:"Arrives",l_arrived:"Arrived",l_now:"less than an hour",a_hours:"{n} hours",a_days:"{n} days",got_letter:"💌 A letter from the past arrived",
  memories:"Memories",mem_add:"⭐ Remember",mem_added:"⭐ Added to memories",mem_none:"No memories yet. Select a chat message and tap Remember",mem_gift:"A gift from",mem_photo:"A photo from",mem_saved:"⭐ From",mem_remove:"Remove from memories",more:"Older"});
Object.assign(T.ar, {n_touch:"💗 {n}: لامست قلبي",n_letter:"💌 وصلتك رسالة من الماضي من {n}"});
Object.assign(T.en, {n_touch:"💗 {n}: you touched my heart",n_letter:"💌 A letter from the past from {n}"});

Object.assign(ICONS, {
  let: svg(`<rect x="5" y="14" width="38" height="27" rx="3" fill="#7a0e2e"/><g class="a-pop"><rect x="11" y="9" width="26" height="22" rx="2" fill="#fff" stroke="#f6c945" stroke-width="2"/><path d="M16 15h16M16 20h11" stroke="#a3173f" stroke-width="2"/></g><path d="M5 17l19 14 19-14v21a3 3 0 01-3 3H8a3 3 0 01-3-3z" fill="#a3173f"/><circle cx="24" cy="33" r="4" fill="#f6c945"/>`),
  mem: svg(`<rect x="8" y="6" width="32" height="38" rx="3" fill="#7a0e2e"/><rect x="13" y="11" width="22" height="20" rx="2" fill="#fff1c1"/><path class="a-flip" d="M24 28c-11-7-7-15-2-13 1 .5 2 1.500 2 3 0-1.500 1-2.500 2-3 5-2 9 6-2 13z" fill="#e0345f"/><path d="M14 37h20" stroke="#f6c945" stroke-width="3" stroke-linecap="round"/>`)
});

// ===== لامست قلبي =====
function burst(){
  document.querySelectorAll(".burst").forEach(x => x.remove());
  const box = el("div","burst");
  box.append(el("div","big","❤️"), el("b","",t("touch")));
  for (let i=0;i<28;i++){
    const spark = el("i","",i%3 ? "✦" : "✨"), angle = i/28*Math.PI*2, far = 110 + Math.random()*120;
    spark.style.setProperty("--x", Math.cos(angle)*far + "px");
    spark.style.setProperty("--y", Math.sin(angle)*far + "px");
    spark.style.animationDelay = Math.random() + "s";
    spark.style.fontSize = 12 + Math.random()*18 + "px";
    box.append(spark);
  }
  document.body.append(box);
  if (navigator.vibrate) navigator.vibrate([200,100,200,100,400]);
  setTimeout(()=>box.remove(), 3500);
}
function touchButton(){
  const b = el("button","touch"); b.innerHTML = ICO_HEART;
  b.setAttribute("aria-label", t("touch"));
  b.onclick = ()=>run(b, async()=>{ await rpc("send_touch"); burst(); ping(); });
  return b;
}

// يُستدعى من الفحص الدوري ما دام التطبيق مفتوحاً
async function checkNew(mine){
  const base = "?couple_id=eq."+mine+"&sender=neq."+session.uid;
  const touch = (await api("/rest/v1/touches"+base+"&select=id&seen_at=is.null&limit=1"))[0];
  if (!couple || couple.id!==mine) return;
  if (touch){ await rpc("see_touches"); burst(); }
  const letter = (await api("/rest/v1/future_letters"+base+"&select=open_at&seen_at=is.null&order=open_at.desc&limit=1"))[0];
  if (!letter || !couple || couple.id!==mine) return;
  const key = "letter-"+mine;
  if (localStorage.getItem(key)!==letter.open_at){
    localStorage.setItem(key, letter.open_at);
    toast(t("got_letter"), showLetters);
  }
}

// ===== رسالة بالمستقبل =====
function age(from){
  const hours = Math.floor((Date.now() - new Date(from))/3600000);
  if (hours < 1) return t("l_now");
  return hours < 48 ? t("a_hours").replace("{n}", hours) : t("a_days").replace("{n}", Math.floor(hours/24));
}
const fullDate = d => new Date(d).toLocaleString(lang, {year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
function playerFor(path){
  const a = el("audio"); a.controls = true; a.preload = "metadata";
  signed(a, path).catch(()=>{});
  return a;
}

function showLetters(){
  back = showHome;
  screen(t("letters"), `<div class="page">
    <textarea id="l_body" maxlength="4000" placeholder="${t("l_text")}"></textarea>
    <button class="alt" id="l_rec">${t("l_voice")}</button>
    <div id="l_voicebox" hidden><small>${t("l_ready")}</small><audio id="l_play" controls></audio><button class="alt" id="l_drop">${t("l_drop")}</button></div>
    <div class="line"><label>${t("l_day")}<input id="l_day" type="date"></label><label>${t("l_hour")}<input id="l_hour" type="time" value="09:00"></label></div>
    <button id="l_send">${t("l_send")}</button><div id="note"></div><div id="items"></div></div>`, backButton());
  $("back").onclick = showHome;
  $("l_day").min = todayIso();
  const items = $("items"), recButton = $("l_rec");
  let voice = null, rec = null;
  const setVoice = blob => {
    voice = blob;
    $("l_voicebox").hidden = !blob; recButton.hidden = !!blob; $("l_body").hidden = !!blob;
    if (blob) $("l_play").src = URL.createObjectURL(blob);
  };
  $("l_drop").onclick = ()=>setVoice(null);
  recButton.onclick = () => run(null, async()=>{
    if (rec){ rec.stop(); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
    catch(e){ throw new Error(t("mic")); }
    const chunks = [], r = new MediaRecorder(stream);
    r.ondataavailable = e => chunks.push(e.data);
    r.onstop = () => {
      rec = null; stream.getTracks().forEach(x=>x.stop());
      if (!items.isConnected) return;
      recButton.textContent = t("l_voice");
      setVoice(new Blob(chunks, {type:"audio/" + ((r.mimeType||"audio/webm").split("/")[1]).split(";")[0]}));
    };
    r.start(); rec = r; recButton.textContent = t("l_stop");
    // نوقف التسجيل إن غادر الصفحة، وبعد دقيقتين على الأكثر
    const watch = setInterval(()=>{ if (r.state!=="recording") clearInterval(watch); else if (!items.isConnected) r.stop(); }, 500);
    setTimeout(()=>{ if (r.state==="recording") r.stop(); }, 120000);
  });

  const load = async()=>{
    const rows = await api("/rest/v1/future_letters?select=*&couple_id=eq."+couple.id+"&order=open_at.desc&limit=200");
    if (!items.isConnected) return;
    const card = l => {
      const mine = l.sender===session.uid, opened = new Date(l.open_at) <= new Date(), box = el("div","card item");
      if (mine) box.append(el("small","",t(opened ? "l_arrived" : "l_arrive")+" · "+fullDate(l.open_at)));
      else box.append(el("b","",t("l_by").replace("{n}", couple.partner_name)+" "+t("l_ago").replace("{a}", age(l.created_at))),
        el("small","",fullDate(l.created_at)));
      box.append(l.media_path ? playerFor(l.media_path) : el("div","",l.body));
      if (mine && !opened){
        const del = el("button","faded",t("remove"));
        del.onclick = async ()=>{ if (await askBox(t("sure_del"))) run(del, async()=>{
          if (l.media_path) await api("/storage/v1/object/media/"+l.media_path, {method:"DELETE"});
          await api("/rest/v1/future_letters?id=eq."+l.id, {method:"DELETE"});
          await load();
        }); };
        box.append(del);
      }
      return box;
    };
    const inbox = rows.filter(l => l.sender!==session.uid), mine = rows.filter(l => l.sender===session.uid);
    items.replaceChildren(
      ...(inbox.length ? [el("b","",t("l_inbox")), ...inbox.map(card)] : []),
      ...(mine.length ? [el("b","",t("l_mine")), ...mine.map(card)] : []));
    if (inbox.some(l => !l.seen_at)) await rpc("see_letters");
  };

  $("l_send").onclick = e => run(e.target, async()=>{
    const body = $("l_body").value.trim(), day = $("l_day").value, hour = $("l_hour").value;
    if (rec || (!voice && !body) || !day || !hour) throw new Error(t("l_need"));
    const open = new Date(day+"T"+hour);
    if (!(open > new Date())) throw new Error("LETTER_TIME");
    let media_path = null;
    if (voice){
      if (voice.size > 10*1024*1024) throw new Error(t("big"));
      media_path = `${couple.id}/letter-${crypto.randomUUID()}.${voice.type.split("/")[1]||"webm"}`;
      await api("/storage/v1/object/media/"+media_path, {method:"POST", body:voice, headers:{"Content-Type":voice.type}});
    }
    await api("/rest/v1/future_letters", {json:{couple_id:couple.id, sender:session.uid, body:voice ? null : body, media_path, open_at:open.toISOString()}, headers:{Prefer:"return=minimal"}});
    $("l_body").value = ""; setVoice(null); $("note").textContent = t("l_saved");
    await load();
  });
  load().catch(fail);
}

// ===== الذكريات: الرسائل المحفوظة، صور المحادثة، والهدايا على خط زمني =====
function showMemories(){
  back = showHome;
  screen(t("memories"), `<div class="page"><div id="items"></div><button class="alt" id="m_more" hidden>${t("more")}</button></div>`, backButton());
  $("back").onclick = showHome;
  const items = $("items"), more = $("m_more");
  let before = null;
  const card = m => {
    const box = el("div","card item memory");
    const title = m.type==="gift" ? t("mem_gift") : m.type==="harvest" ? t("mem_harvest") : m.type==="photo" ? t("mem_photo") : t("mem_saved");
    box.append(el("small","",title+" "+nameOf(m.sender)+" · "+fullDate(m.at)));
    if (m.type==="gift" || m.type==="harvest"){
      const big = el("div","face"); big.append(giftView(m.gift)); box.append(big);
    } else if (m.kind==="text"){
      box.append(el("div","said",m.body));
    } else if (m.kind==="audio"){
      box.append(playerFor(m.media_path));
    } else {
      const media = el(m.kind==="video" ? "video" : "img");
      if (m.kind==="video"){ media.controls = true; media.preload = "metadata"; media.style.maxWidth = "100%"; }
      signed(media, m.media_path).catch(()=>{});
      box.append(media);
      if (m.body) box.append(el("div","said",m.body));
    }
    if (m.type==="saved"){
      const del = el("button","faded",t("mem_remove"));
      del.onclick = ()=>run(del, async()=>{ await rpc("remove_memory", {p_id:m.id}); ping(); showMemories(); });
      box.append(del);
    }
    return box;
  };
  const load = async()=>{
    const rows = await rpc("memories_timeline", {p_before:before});
    if (!items.isConnected) return;
    rows.forEach(m => items.append(card(m)));
    if (rows.length) before = rows[rows.length-1].at;
    more.hidden = rows.length < 30;
    if (!items.children.length) items.append(el("p","",t("mem_none")));
  };
  more.onclick = ()=>run(more, load);
  load().catch(fail);
}
