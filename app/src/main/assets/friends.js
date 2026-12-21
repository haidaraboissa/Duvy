// 0.26: وضع الأصدقاء: مجموعة حتى 4، دردشة جماعية وخاصة، إبلاغ وحظر
Object.assign(T.ar, {fr_code_lbl:"عندك رمز دعوة من صديقك؟ اكتبو هون:", fr_code_ph:"رمز الدعوة (6 أرقام)", fr_code_in_name:"هاد الرقم رمز دعوة وهو غير صالح أو منتهي. اطلب من صديقك رمز جديد.", "fr_mode_t": "كيف رح تستخدم ديوفي؟", "fr_mode_c": "💑 مع حبيبي", "fr_mode_f": "👥 مع أصدقائي (لحد 4)", "fr_mode_note": "بتقدر تغيّره قبل ما ترتبط بشريك أو بمجموعة.", "fr_start_t": "مجموعة أصدقائك", "fr_name": "اسم المجموعة", "fr_create": "أنشئ مجموعة", "fr_join": "انضم بكود", "fr_code": "كود المجموعة", "fr_share": "شارك هالكود مع أصدقائك. بيشتغل 24 ساعة.", "fr_chat": "الدردشة الجماعية", "fr_members": "الأصدقاء", "fr_say": "اكتب رسالة", "fr_private": "دردشة خاصة", "fr_report": "إبلاغ", "fr_block": "حظر", "fr_unblock": "إلغاء الحظر", "fr_del": "حذف", "fr_leave": "اخرج من المجموعة", "fr_leave_q": "بدك تطلع من المجموعة؟", "fr_full": "المجموعة ممتلئة (4 كحد أقصى)", "fr_bad_code": "الكود غير صالح", "fr_invite": "كود دعوة جديد", "fr_report_q": "تبلّغ فريق ديوفي عن هالصديق؟", "fr_reported": "انرسل البلاغ، شكراً", "fr_block_q": "تحظر هالصديق؟ ما رح تشوف رسائله بالمجموعة وما رح يقدر يكتبلك بشكل خاص.", "fr_you": "أنت", "fr_settings": "الإعدادات", "fr_none": "ما في رسائل بعد", "fr_blocked": "محظور"});
Object.assign(T.en, {fr_code_lbl:"Got an invite code from a friend? Enter it here:", fr_code_ph:"Invite code (6 digits)", fr_code_in_name:"That number is an invite code and it is invalid or expired. Ask your friend for a new one.", "fr_mode_t": "How will you use Duvy?", "fr_mode_c": "💑 With my partner", "fr_mode_f": "👥 With my friends (up to 4)", "fr_mode_note": "You can change this until you link with a partner or a group.", "fr_start_t": "Your friends group", "fr_name": "Group name", "fr_create": "Create a group", "fr_join": "Join with a code", "fr_code": "Group code", "fr_share": "Share this code with your friends. It works for 24 hours.", "fr_chat": "Group chat", "fr_members": "Friends", "fr_say": "Write a message", "fr_private": "Private chat", "fr_report": "Report", "fr_block": "Block", "fr_unblock": "Unblock", "fr_del": "Delete", "fr_leave": "Leave the group", "fr_leave_q": "Leave the group?", "fr_full": "The group is full (4 at most)", "fr_bad_code": "This code isn't valid", "fr_invite": "New invite code", "fr_report_q": "Report this friend to the Duvy team?", "fr_reported": "Report sent, thank you", "fr_block_q": "Block this friend? You will stop seeing their group messages and they can't write to you privately.", "fr_you": "You", "fr_settings": "Settings", "fr_none": "No messages yet", "fr_blocked": "Blocked"});

(()=>{ const st = document.createElement("style"); st.textContent = `
.fr-pick{display:flex;flex-direction:column;gap:14px;margin-top:20px}.fr-pick button{padding:22px 14px;font-size:18px}
.fr-members .card{display:flex;align-items:center;gap:8px;padding:10px 12px;margin:6px 0}.fr-members .card b{flex:1}
.fr-members .card button{padding:6px 10px;font-size:13px}
.fr-sender{font-size:11px;opacity:.7;display:block;margin-bottom:2px}
.fr-act{display:flex;flex-direction:column;gap:8px}`; document.head.append(st); })();

let friendGroup = null;

// اختيار الوضع قبل الدخول بالإيميل (للحسابات الجديدة فقط)
(()=>{
  const orig = window.showAuth;
  window.showAuth = function(signup){
    const s = signup === undefined ? !localStorage.getItem("hasAccount") : signup;
    if (s && !localStorage.getItem("appMode")) return showModePick();
    return orig(signup);
  };
})();
function showModePick(){
  back = null;
  screen("Duvy", `<div class="page"><h3>${t("fr_mode_t")}</h3><div class="fr-pick">
    <button id="m_c">${t("fr_mode_c")}</button><button class="alt" id="m_f">${t("fr_mode_f")}</button></div>
    <p><small>${t("fr_mode_note")}</small></p>
    <button class="faded" id="m_have">${t("have")}</button></div>`);
  const go = m => { localStorage.setItem("appMode", m); showAuth(true); };
  $("m_c").onclick = ()=>go("couple");
  $("m_f").onclick = ()=>go("friends");
  $("m_have").onclick = ()=>{ localStorage.setItem("hasAccount","1"); showAuth(false); };
}

const frErr = e => { const m = String(e && e.message || e); if (m.includes("TOUCH_SOON")) return t("touch_soon"); if (m.includes("TOO_SOON")) return t("wait") + " " + (m.split(":")[1]||2) + " " + t("min"); return m.includes("GROUP_FULL") ? t("fr_full") : m.includes("BLOCKED") ? t("fr_blocked") : m.includes("IN_GROUP") ? "✓" : m; };

async function showFriends(){
  friendGroup = await rpc("my_group");
  if (typeof startFriendPings === "function") startFriendPings();
  if (!window.__homeOrig) window.__homeOrig = window.showHome;
  window.showHome = showFriendsHome;
  friendGroup ? showFriendsHome() : showGroupStart();
}

function showGroupStart(){
  back = null;
  screen(t("fr_start_t"), `<div class="page">
    <input id="gname" maxlength="40" placeholder="${t("fr_name")}">
    <button id="gmake">${t("fr_create")}</button><div id="gshown"></div>
    <p>${t("or")}</p>
    <small>${t("fr_code_lbl")}</small>
    <input id="gcode" dir="ltr" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="${t("fr_code_ph")}">
    <button class="alt" id="gjoin">${t("fr_join")}</button>
    <button class="faded" id="tolove">${t("fr_sw_c")}</button></div>`, logoutButton());
  $("tolove").onclick = ()=>switchMode("couple");
  bindLogout();
  $("gcode").oninput = ()=>{ const v = latin($("gcode").value).replace(/\D/g,"").slice(0,8); if (v !== $("gcode").value) $("gcode").value = v; };
  $("gmake").onclick = e => run(e.target, async()=>{
    const name = $("gname").value.trim(); if (!name) return;
    if (/^\d{6}$/.test(latin(name))){ // رمز دعوة مكتوب بخانة الاسم: انضمام بدل إنشاء
      let ok = false; try { ok = await rpc("join_group", {p_code:latin(name)}); } catch(x){ throw new Error(frErr(x)); }
      if (ok) return showFriends();
      throw new Error(t("fr_code_in_name"));
    }
    try { await rpc("create_group", {p_name:name}); } catch(x){ throw new Error(frErr(x)); }
    await showFriends();
  });
  $("gjoin").onclick = e => run(e.target, async()=>{
    const typed = latin($("gcode").value).replace(/\D/g,"");
    if (typed.length === 8) throw new Error(t("fr_is_couple"));
    let ok; try { ok = await rpc("join_group", {p_code:typed}); } catch(x){ throw new Error(frErr(x)); }
    if (!ok) throw new Error(t("fr_bad_code"));
    await showFriends();
  });
}

function friendName(id){
  if (id === session.uid) return t("fr_you");
  const m = friendGroup && (friendGroup.members.find(x => x.id === id) || (friendGroup.former||[]).find(x => x.id === id));
  return m ? m.name : "?";
}

ICONS.fri = svg(`<g class="a-pop"><circle cx="17" cy="16" r="7" fill="#a3173f"/><circle cx="32" cy="18" r="6" fill="#d9486f"/><path d="M4 40c0-9 6-14 13-14s13 5 13 14z" fill="#7a0e2e"/><path d="M28 40c0-6 3-10 8-10s8 4 8 10z" fill="#b8264f"/></g>`);
async function showFriendsHome(){
  back = null;
  screen(friendGroup.name, `<div class="page"><div id="fup_host"></div><div id="fgrid" class="fr-members"></div></div>`, "");
  app.className = ""; if (typeof applyLook === "function") applyLook();
  if (typeof friendUpsetBanner === "function") friendUpsetBanner($("fup_host"));
  const grid = $("fgrid"), items = [["open","open", t("fr_chat"), ()=>showFriendChat(null)],
    ["fri","fri", t("fr_pc"), showFriendMembers],
    ["nud","nud", t("nudges"), ()=>pickFriend(t("nudges"), showFriendNudges)],
    ["gif","gif", t("gifts"), ()=>pickFriend(t("gifts"), showFriendGift)],
    ["drw","drw", t("draw"), ()=>pickFriend(t("draw"), showFriendDraw)],
    ["games","games", t("games"), showFriendGames], ["garden","garden", t("garden"), showGarden], ["pet","pet", t("pet"), showPet],
    ["let","let", t("letters"), ()=>pickFriend(t("letters"), showFriendLetters)],
    ["mem","mem", t("fr_mem"), showFriendMemories],
    ["loc","loc", t("loc_t"), ()=>pickFriend(t("loc_t"), sendFriendLocation)],
    ["ups","ups", t("fr_up_t"), showFriendUpset]];
  const tiles = el("div","grid3"); tiles.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px";
  items.forEach(([id, ic, label, go], i) => {
    const b = el("button","tile"), round = el("span","round");
    round.innerHTML = tint(ICONS[ic], "icons", i);
    b.id = "f_"+id; b.append(round, el("span","",label)); b.onclick = go; tiles.append(b);
  });
  grid.append(tiles);
  const [csheet, ctab] = curtainPull(showFriendSettings); app.append(csheet, ctab);
  const refresh = async()=>{
    if (!tiles.isConnected) return;
    try {
      friendGroup = await rpc("my_group") || friendGroup;
      if (typeof friendUpsetBanner === "function" && $("fup_host")) friendUpsetBanner($("fup_host"));
      const u = await rpc("friend_unread"), n = (u.group||0) ;
      const priv = Object.entries(u).filter(([k]) => k !== "group").reduce((s,[,v]) => s+v, 0);
      [["f_open", n], ["f_fri", priv]].forEach(([id, c]) => { const tile = $(id); if (!tile) return; tile.querySelector(".tbadge")?.remove(); if (c > 0) tile.append(el("span","tbadge", c > 99 ? "99+" : String(c))); });
    } catch(e){}
    if (tiles.isConnected) setTimeout(refresh, 4000);
  };
  refresh();
}

function friendOthers(){ return (friendGroup.members || []).filter(m => m.id !== session.uid); }
// اختيار الصديق ثم تنفيذ الإجراء. إذا في صديق واحد بالمجموعة ننفذ مباشرة
function pickFriend(title, go){
  const others = friendOthers();
  if (others.length === 1) return go(others[0].id);
  back = showFriendsHome;
  screen(title, `<div class="page"><p>${t("fr_pick")}</p><div id="fpick"></div></div>`, backButton());
  $("back").onclick = showFriendsHome;
  others.forEach(m => { const b = el("button","alt fr-pick", m.name); b.onclick = ()=>go(m.id); $("fpick").append(b); });
}
async function sendFriendLocation(withId){
  if (!(await askBox(t("loc_ask")))) return;
  const btn = $("f_loc");
  run(btn, async()=>{
    const pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, ()=>no(new Error(t("loc_fail"))), {enableHighAccuracy:true, timeout:30000}));
    await rpc("send_friend_msg", {p_body:"📍 https://maps.google.com/?q=" + pos.coords.latitude.toFixed(6) + "," + pos.coords.longitude.toFixed(6), p_to:withId}).catch(x => { throw new Error(frErr(x)); });
    toast(t("loc_ok") + " · " + friendName(withId));
  });
}

function showFriendMembers(){
  back = showFriendsHome;
  screen(t("fr_members"), `<div class="page fr-members" id="fm"></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const draw = async()=>{
    const u = await rpc("friend_unread").catch(()=>({}));
    $("fm").replaceChildren();
    friendGroup.members.forEach(m => {
      const card = el("div","card"), who = el("b","", m.name + (m.id === session.uid ? " · "+t("fr_you") : ""));
      card.append(who);
      if (m.id !== session.uid){
        const chat = el("button","", "💬 " + t("fr_private") + (u[m.id] ? " ("+u[m.id]+")" : ""));
        chat.onclick = ()=>showFriendChat(m.id); card.append(chat);
        const blk = el("button","faded", m.blocked ? t("fr_unblock") : t("fr_block"));
        blk.onclick = ()=>run(blk, async()=>{
          if (!m.blocked && !(await askBox(t("fr_block_q")))) return;
          await rpc("block_friend", {p_user:m.id, p_on:!m.blocked}); friendGroup = await rpc("my_group"); draw();
        });
        card.append(blk);
      }
      $("fm").append(card);
    });
  };
  draw().catch(fail);
}

function showFriendChat(withId){
  back = showFriendsHome;
  const title = withId ? friendName(withId) : friendGroup.name;
  screen(title, `<div id="list"></div><footer>
    <button class="alt" id="attach">📎</button><button class="alt" id="mic">${typeof whisper === "function" ? whisper() : "🎙️"}</button>
    <textarea id="text" rows="1" maxlength="4000" placeholder="${t("fr_say")}"></textarea>
    <button id="send" class="plane" aria-label="${t("send")}">${PLANE}</button>
    <input type="file" id="file" accept="image/*,video/*,audio/*" hidden></footer>`,
    `<button id="fradio" class="ico" aria-label="${t("radio")}">${ICO_RADIO}</button><button id="fsong" class="ico" aria-label="${t("song")}">${ICO_SONG}</button><button id="back" class="ico" aria-label="${t("back")}">${t("back")}</button>`);
  $("back").onclick = showFriendsHome;
  $("fradio").onclick = ()=>showFriendMusic(withId);
  $("fsong").onclick = ()=>{ window.__musicTo = withId || null; if (native({cmd:"song", send:t("song_send"), hint:t("song_hint")}) !== "ok") toast(t("song_phone"), ()=>{}); };
  { const head = document.querySelector("header"); if (head) head.classList.add("talk"); }
  app.className = "chat"; if (typeof applyLook === "function") applyLook();
  const list = $("list"), seen = new Set(), bodies = new Map(); let last = 0, editSince = null, editId = null;
  const draw = m => {
    if (seen.has(m.id)) return; seen.add(m.id); last = Math.max(last, m.id);
    const mine = m.sender === session.uid, box = el("div","msg"+(mine ? " me" : "")+(m.faded ? " fr-faded" : ""));
    if (!withId && !mine) box.append(el("small","fr-sender",friendName(m.sender)));
    const shownBody = m.deleted ? t("deleted") : m.kind === "nudge" ? "👉❤️ " + t("fr_miss") + (m.body === "alert" ? " 🔔" : "") : m.kind === "touch" ? "💗 " + t("fr_touch") : (heardText(m.body) || m.body);
    let special = !m.deleted && typeof friendBubbleBody === "function" ? friendBubbleBody(m) : null;
    const isMap = !m.deleted && m.kind === "text" && MAP.test(m.body || "");
    if (isMap){ special = el("a","",t("map")); special.href = m.body.match(MAP)[1]; special.target = "_blank"; special.rel = "noopener"; }
    const contentBox = el("div","content"+(m.deleted ? " gone" : ""), special ? "" : shownBody);
    if (special) contentBox.append(special);
    box.append(contentBox);
    bodies.set(m.id, contentBox);
    box.append(el("small","time", new Date(m.created_at).toLocaleTimeString(lang,{hour:"2-digit",minute:"2-digit"}) + (m.edited_at ? " ✎" : "")));
    box.onclick = ()=>{
      if (m.deleted) return;
      const {pop, card} = popup(), acts = el("div","fr-act"); card.append(acts);
      pop.onclick = e => { if (e.target === pop) pop.remove(); };
      if (!withId){
        const sv = el("button","",t("fr_mem_save")); sv.onclick = ()=>run(sv, async()=>{ await rpc("save_friend_memory", {p_msg:m.id}); pop.remove(); toast(t("fr_mem_saved"), ()=>{}); });
        acts.append(sv);
      }
      if (mine && m.kind === "text" && !MAP.test(m.body || "") && !HEARD.test(m.body || "")){
        const ed = el("button","",t("edit")); ed.onclick = ()=>{ pop.remove(); setEdit(m); };
        acts.append(ed);
      }
      if (mine){
        const d = el("button","",t("fr_del")); d.onclick = ()=>run(d, async()=>{ await rpc("delete_friend_msg", {p_id:m.id}); pop.remove(); m.deleted = true; box.querySelector(".content").textContent = t("deleted"); box.querySelector(".content").classList.add("gone"); });
        acts.append(d);
      } else {
        const r = el("button","faded",t("fr_report")); r.onclick = ()=>run(r, async()=>{ pop.remove(); if (!(await askBox(t("fr_report_q")))) return; await rpc("report_friend", {p_user:m.sender, p_msg:m.id}); toast(t("fr_reported"), ()=>{}); });
        const b = el("button","faded",t("fr_block")); b.onclick = ()=>run(b, async()=>{ pop.remove(); if (!(await askBox(t("fr_block_q")))) return; await rpc("block_friend", {p_user:m.sender, p_on:true}); friendGroup = await rpc("my_group"); box.remove(); });
        acts.append(r, b);
      }
    };
    const stick = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    list.append(box); if (stick || !last) list.scrollTop = list.scrollHeight;
  };
  const load = async()=>{
    if (!list.isConnected) return;
    try {
      const rows = await rpc("list_friend_msgs", {p_with:withId, p_after:last});
      rows.forEach(draw);
      if (editSince === null) editSince = new Date().toISOString();
      const eds = await rpc("list_friend_edits", {p_with:withId, p_since:editSince});
      eds.forEach(x => { const c = bodies.get(x.id); if (c && !c.querySelector("a")){ c.textContent = x.body; const tm = c.parentNode.querySelector(".time"); if (tm && !tm.textContent.includes("✎")) tm.textContent += " ✎"; } if (x.edited_at > editSince) editSince = x.edited_at; });
      if (rows.length) { list.scrollTop = list.scrollHeight; rpc("friend_read", {p_with:withId}).catch(()=>{}); }
    } catch(e){}
    if (list.isConnected) setTimeout(load, 2500);
  };
  load();
  const bar = el("div","fr-editbar"); bar.hidden = true; $("list").after(bar);
  const setEdit = m => {
    editId = m ? m.id : null; bar.hidden = !m; bar.textContent = "";
    if (!m) { $("text").value = ""; return; }
    const x = el("button","alt","✕"); x.onclick = ()=>setEdit(null);
    bar.append(el("span","","✎ " + t("edit") + ": " + (m.body || "").slice(0, 50)), x);
    $("text").value = m.body; $("text").focus();
  };
  const send = ()=>{
    const v = $("text").value.trim(); if (!v) return;
    if (editId){
      const id = editId, c = bodies.get(id);
      if (c && c.textContent === v) return setEdit(null);
      return rpc("edit_friend_msg", {p_id:id, p_body:v}).then(()=>{ if (c){ c.textContent = v; const tm = c.parentNode.querySelector(".time"); if (tm && !tm.textContent.includes("✎")) tm.textContent += " ✎"; } setEdit(null); }).catch(x => fail(new Error(frErr(x))));
    }
    $("text").value = "";
    rpc("send_friend_msg", {p_body:v, p_to:withId}).then(()=>{ list.scrollTop = list.scrollHeight; }).catch(x => { $("text").value = v; fail(new Error(frErr(x))); });
  };
  $("send").onclick = send;
  if (typeof bindFriendMedia === "function") bindFriendMedia(withId, list);
  $("text").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) send(); };
}

function showFriendSettings(){
  back = showFriendsHome;
  screen(t("fr_settings"), `<div class="page grow"><div id="fcode"></div>
    <button class="alt" id="finv">${t("fr_invite")}</button>
    <button class="alt" id="out">${t("logout")}</button>
    <button class="faded" id="fleave">${t("fr_leave")}</button></div>`, backButton());
  $("back").onclick = showFriendsHome; bindLogout();
  { const perms = el("div"), pc = typeof permsCard === "function" ? permsCard() : null; perms.id = "perms"; if (pc) perms.append(pc); document.querySelector(".page").prepend(perms); const pg = typeof pushGuideCard === "function" ? pushGuideCard() : null; if (pg) perms.after(pg); }
  $("out").before(styleCard());
  if (typeof langCard === "function") $("out").before(langCard());
  $("finv").onclick = e => run(e.target, async()=>{
    const c = await rpc("group_code");
    $("fcode").innerHTML = `<p>${t("fr_share")}</p><div class="code" id="fshown"></div>`; $("fshown").textContent = c;
    if (typeof PLAY_URL !== "undefined"){ const sb = el("button","alt",t("inv_btn_f")); sb.onclick = () => nat({cmd:"share", text:t("inv_text_f").replace("{url}", PLAY_URL).replace("{code}", c)}); $("fcode").append(sb); }
  });
  $("fleave").onclick = async e => {
    if (await askBox(t("fr_leave_q"))) run(e.target, async()=>{ await rpc("leave_group"); friendGroup = null; await route(); });
  };
}
