// 0.28: وضع الأصدقاء: حديقة وحيوان لكل اثنين، ذكريات جماعية، مزعوج منك، الخروج بعد شهر
Object.assign(T.ar, {"fr_mem": "الذكريات", "fr_mem_none": "ما في ذكريات بعد. اضغط على رسالة بالدردشة الجماعية واحفظها ⭐", "fr_mem_save": "⭐ احفظ بالذكريات", "fr_mem_saved": "انحفظت بالذكريات ⭐", "fr_mem_del": "احذف من الذكريات", "fr_harvest": "قطفت وردة", "fr_up_t": "مزعوج منك", "fr_up_pick": "مين مزعوج منه؟", "fr_up_off": "رجعت الأمور تمام", "fr_up_with": "مزعوج من {n}", "fr_up_you": "{n} مزعوج منك", "fr_up_note": "القيود بس بالدردشة الخاصة بينكم وبـ«اشتقتلك» والهدايا. الدردشة الجماعية والألعاب مفتوحة.", "fr_bed": "هذا الحوض لثنائي ثاني بالمجموعة. استعمل الحوض الثاني 🌱", "fr_small": "لازم يكون بالمجموعة شخصين على الأقل", "fr_up_limit": "هو مزعوج منك. بتقدر ترسله رسالتين بالساعة بس بالدردشة الخاصة.", "fr_leave_q": "بدك تطلع من المجموعة؟ رسائلك وذكرياتك بتضل باهتة شهر، وبعدها بتنحذف. إذا رجعت خلال الشهر بترجع متل ما كانت.", "fr_former": "خرج من المجموعة", "fr_miss": "اشتقتلك", "fr_push_msg": "💬 {n} بعتلك رسالة", "fr_push_grp": "💬 {n} كتب بالمجموعة", "fr_ping_media": "📎 {n} بعتلك ملف", "fr_touch": "لامست قلبي", "fr_loc": "موقعي", "fr_ping_miss": "{n}: اشتقتلك 👉❤️", "fr_ping_touch": "💗 {n} لامس قلبك", "fr_sw_f": "👥 بدي أستخدم وضع الأصدقاء", "fr_sw_c": "💑 بدي أستخدم وضع الحبيب", "fr_sw_f_q": "تبدّل لوضع الأصدقاء؟ (ممكن قبل ما ترتبط بشريك)", "fr_sw_c_q": "تبدّل لوضع الحبيب؟ (ممكن قبل ما تنضم لمجموعة)", "fr_is_group": "هذا كود مجموعة أصدقاء (6 أرقام) وحسابك بوضع الحبيب. اضغط «بدي أستخدم وضع الأصدقاء» تحت.", "fr_is_couple": "هذا كود حبيب (8 أرقام) وحسابك بوضع الأصدقاء. اضغط «بدي أستخدم وضع الحبيب» تحت."});
Object.assign(T.en, {"fr_mem": "Memories", "fr_mem_none": "No memories yet. Tap a message in the group chat and save it ⭐", "fr_mem_save": "⭐ Save to memories", "fr_mem_saved": "Saved to memories ⭐", "fr_mem_del": "Remove from memories", "fr_harvest": "picked a flower", "fr_up_t": "Upset with you", "fr_up_pick": "Who are you upset with?", "fr_up_off": "We're okay again", "fr_up_with": "Upset with {n}", "fr_up_you": "{n} is upset with you", "fr_up_note": "Limits apply only to your private chat, miss-you pings and gifts. The group chat and games stay open.", "fr_bed": "This bed belongs to the other pair in the group. Use the other bed 🌱", "fr_small": "The group needs at least two people", "fr_up_limit": "They're upset with you. You can send them two private messages an hour.", "fr_leave_q": "Leave the group? Your messages and memories stay faded for a month, then they're deleted. If you come back within the month, everything returns.", "fr_former": "left the group", "fr_miss": "I miss you", "fr_push_msg": "💬 {n} sent you a message", "fr_push_grp": "💬 {n} wrote in the group", "fr_ping_media": "📎 {n} sent you a file", "fr_touch": "Touched my heart", "fr_loc": "My location", "fr_ping_miss": "{n}: I miss you 👉❤️", "fr_ping_touch": "💗 {n} touched your heart", "fr_sw_f": "👥 I want friends mode", "fr_sw_c": "💑 I want partner mode", "fr_sw_f_q": "Switch to friends mode? (possible before you link with a partner)", "fr_sw_c_q": "Switch to partner mode? (possible before you join a group)", "fr_is_group": "This is a friends group code (6 digits) but your account is in partner mode. Tap “I want friends mode” below.", "fr_is_couple": "This is a partner code (8 digits) but your account is in friends mode. Tap “I want partner mode” below."});

(()=>{ const st = document.createElement("style"); st.textContent = `
.fr-faded{opacity:.45}
.fr-banner{margin:6px 0 10px;padding:10px 12px;border-radius:14px;background:#fff3e0;color:#5d3b00;text-align:center;font-size:14px}
.fr-mem .card{margin:8px 0;padding:10px 12px}.fr-mem .card small{opacity:.7;display:block}`; document.head.append(st); })();

// رسائل خطأ خاصة بالأصدقاء
(()=>{
  const base = window.message;
  window.message = e => {
    const m = String(e && e.message || e);
    if (typeof friendGroup !== "undefined" && friendGroup){
      if (m.includes("BED")) return t("fr_bed");
      if (m.includes("GROUP_SMALL")) return t("fr_small");
      if (m.includes("UPSET_LIMIT")) return t("fr_up_limit");
    }
    return base(e);
  };
})();

// أسماء الأصدقاء في أي شاشة قديمة (الحيوان، الحديقة)
window.friendNameOf = id => friendName(id);

async function showFriendMemories(){
  back = showFriendsHome;
  screen(t("fr_mem"), `<div class="page fr-mem" id="fmem"></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const draw = async()=>{
    const rows = await rpc("friend_memories_list");
    const box = $("fmem"); if (!box) return;
    box.replaceChildren();
    if (!rows.length) box.append(el("p","",t("fr_mem_none")));
    rows.forEach(r => {
      const c = el("div","card"+(r.faded ? " fr-faded" : ""));
      const when = new Date(r.at).toLocaleDateString(lang);
      if (r.type === "harvest"){
        const f = el("div"); if (typeof HEADS !== "undefined" && HEADS[r.body]) f.innerHTML = flowerIcon(r.body) + " "; f.append(document.createTextNode(friendName(r.who) + " · " + t("fr_harvest")));
        c.append(f);
      } else if (r.type === "drawing"){
        const img = el("img"); img.style.cssText = "max-width:100%;border-radius:12px";
        rpc("friend_drawing_get", {p_id:Number(r.body)}).then(src => { if (src) img.src = src; }).catch(()=>{});
        c.append(el("small","", "🎨 " + friendName(r.who)), img);
      } else {
        c.append(el("small","", friendName(r.who)), el("div","", r.body));
        if (r.saved_by === session.uid){ const d = el("button","faded", t("fr_mem_del")); d.onclick = ()=>run(d, async()=>{ await rpc("remove_friend_memory", {p_id:r.id}); draw(); }); c.append(d); }
      }
      c.append(el("small","", when));
      box.append(c);
    });
  };
  draw().catch(fail);
}

async function showFriendUpset(){
  back = showFriendsHome;
  screen(t("fr_up_t"), `<div class="page fr-members"><p>${t("fr_up_note")}</p><div id="fup"></div></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const draw = async()=>{
    friendGroup = await rpc("my_group") || friendGroup;
    const list = await rpc("friend_upsets_list"), mine = list.find(u => u.user === session.uid);
    const box = $("fup"); if (!box) return; box.replaceChildren();
    if (mine){
      box.append(el("div","fr-banner", t("fr_up_with").replace("{n}", friendName(mine.target))));
      const off = el("button","", t("fr_up_off")); off.onclick = ()=>run(off, async()=>{ await rpc("set_friend_upset", {p_target:null}); await draw(); }); box.append(off);
    } else {
      box.append(el("b","", t("fr_up_pick")));
      friendGroup.members.filter(m => m.id !== session.uid).forEach(m => {
        const b = el("button","alt", m.name); b.onclick = ()=>run(b, async()=>{ await rpc("set_friend_upset", {p_target:m.id}); await draw(); }); box.append(b);
      });
    }
    list.filter(u => u.target === session.uid).forEach(u => box.append(el("div","fr-banner", t("fr_up_you").replace("{n}", friendName(u.user)))));
  };
  draw().catch(fail);
}

// شريط «مزعوج» على الواجهة الرئيسية مكان الحالة النفسية
async function friendUpsetBanner(host){
  try {
    const list = await rpc("friend_upsets_list");
    if (!host.isConnected) return;
    host.replaceChildren();
    list.filter(u => u.user === session.uid || u.target === session.uid).forEach(u => {
      const txt = u.user === session.uid ? t("fr_up_with").replace("{n}", friendName(u.target)) : t("fr_up_you").replace("{n}", friendName(u.user));
      const b = el("button","fr-banner", "😤 " + txt); b.style.cssText = "display:block;width:100%;border:0"; b.onclick = showFriendUpset; host.append(b);
    });
  } catch(e){}
}


(()=>{ const st = document.createElement("style"); st.textContent = `.fbar{display:flex;gap:6px;padding:6px 8px;overflow-x:auto;align-items:center}.fbar button,.fbar select{flex:none;padding:6px 10px;font-size:13px;width:auto;margin:0}.fbar select{max-width:96px}`; document.head.append(st); })();

// إشعارات «اشتقتلك» و«لامست قلبي» داخل التطبيق ما دام مفتوحاً
function startFriendPings(){
  if (window.__fpTimer) return;
  const tick = async()=>{
    if (!session || typeof friendGroup === "undefined" || !friendGroup){ window.__fpTimer = null; return; }
    try {
      if (!window.__pushOk) window.__pushOk = await registerPush().catch(()=>false);
      if (!document.hidden && typeof checkFriendPlays === "function") await checkFriendPlays().catch(()=>{});
      if (!document.hidden){
        const rows = await rpc("friend_take_pings");
        for (const p of rows){
          if (p.kind === "touch"){ if (typeof burst === "function") burst(); toast(t("fr_ping_touch").replace("{n}", friendName(p.sender)), ()=>showFriendChat(p.sender)); }
          else if (p.kind === "gift"){ toast(t("fr_ping_gift").replace("{n}", friendName(p.sender)), ()=>showFriendChat(p.sender)); }
          else if (p.kind === "drawing"){ toast(t("fr_ping_draw").replace("{n}", friendName(p.sender)), ()=>showFriendChat(p.sender)); }
          else if (p.kind === "letter"){ toast(t("fr_ping_letter").replace("{n}", friendName(p.sender)), ()=>showFriendLetters(p.sender)); }
          else if (["image","video","audio","file"].includes(p.kind)){ toast(t("fr_ping_media").replace("{n}", friendName(p.sender)), ()=>showFriendChat(p.sender)); }
          else if (p.kind === "nudge"){ if (p.body === "alert" && typeof ring === "function") ring(); toast(t("fr_ping_miss").replace("{n}", friendName(p.sender)), ()=>showFriendChat(p.sender)); }
        }
      }
    } catch(e){}
    window.__fpTimer = setTimeout(tick, 5000);
  };
  window.__fpTimer = setTimeout(tick, 1500);
}

// تسجيل رمز Firebase لهذا الجهاز عند الخادم، وإرسال نصوص الإشعارات المترجمة للتطبيق الأصلي
const PUSH_KEYS = ["fr_push_msg","fr_push_grp","fr_ping_miss","fr_ping_touch","fr_ping_gift","fr_ping_draw","fr_ping_media","fr_ping_letter"];
async function registerPush(){
  const s = deviceStatus(); if (!s || !s.push || !session) return false;
  native({cmd:"pushtexts", texts:Object.fromEntries(PUSH_KEYS.map(k => [k, t(k)]))});
  if (!s.notify && !window.__askedNotify){ window.__askedNotify = true; native({cmd:"notify"}); }
  if (!localStorage.getItem("pushGuide") && PUSH_AGGRESSIVE.test(s.maker || "")){ localStorage.setItem("pushGuide","1"); toast(t("pg_toast"), showPushGuide); }
  const mark = session.uid + ":" + s.push;
  if (localStorage.getItem("pushTok") !== mark){ await rpc("register_push", {p_token:s.push}); localStorage.setItem("pushTok", mark); }
  return true;
}

Object.assign(T.ar, {"fr_pick": "اختر الصديق", "pg_t": "الإشعارات ما بتوصل والتطبيق مغلق؟", "pg_note": "بعض الهواتف (شاومي، أوبو، فيفو، هواوي، سامسونج...) بتوقف التطبيقات المغلقة لتوفير البطارية. فعّل الخيارات التالية مرة وحدة:", "pg_auto": "1) السماح بالتشغيل بالخلفية / التشغيل التلقائي", "pg_batt": "2) البطارية: بدون قيود", "pg_chan": "3) صوت وأهمية الإشعارات", "pg_pk": "4) شاومي: توفير البطارية ← بدون قيود", "pg_toast": "🔔 اضغط هون لضبط وصول الإشعارات على هاتفك"});
Object.assign(T.en, {"fr_pick": "Choose a friend", "pg_t": "Notifications not arriving when the app is closed?", "pg_note": "Some phones (Xiaomi, Oppo, Vivo, Huawei, Samsung…) stop closed apps to save battery. Turn these on once:", "pg_auto": "1) Allow background run / Autostart", "pg_batt": "2) Battery: no restrictions", "pg_chan": "3) Notification sound and importance", "pg_pk": "4) Xiaomi: Battery saver → No restrictions", "pg_toast": "🔔 Tap here to set up notification delivery on your phone"});
const PUSH_AGGRESSIVE = /xiaomi|redmi|poco|oppo|realme|oneplus|vivo|iqoo|huawei|honor|samsung|asus|tecno|infinix|itel|meizu|lenovo|letv/;
function showPushGuide(){
  back = typeof showFriendsHome === "function" ? showFriendsHome : showHome;
  const st = deviceStatus() || {}, miui = /xiaomi|redmi|poco/.test(st.maker || "");
  screen(t("pg_t"), `<div class="page"><p>${t("pg_note")}</p><div id="pg"></div></div>`, backButton());
  $("back").onclick = back;
  const add = (label, cmd) => { const b = el("button","alt",label); b.onclick = ()=>native({cmd}); $("pg").append(b); };
  add(t("pg_auto"), "bgsettings"); add(t("pg_batt"), "battery"); add(t("pg_chan"), "chansettings");
  if (miui) add(t("pg_pk"), "powerkeeper");
}
function pushGuideCard(){
  const st = deviceStatus(); if (!st || !st.push) return null;
  const card = el("div","card"); card.append(el("b","",t("pg_t")));
  const b = el("button","alt","⚙️ " + t("pg_chan").replace(/^\d\) /,"")); b.onclick = showPushGuide; card.append(b);
  return card;
}
