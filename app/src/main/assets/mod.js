// الإشراف (update-0.38): شاشة المشرف، ونافذة الإنذار للمستخدم
let ADMIN = false;
Object.entries({
  ar:["حسابك موقوف حالياً","وصلك إنذار من إدارة Duvy. التزم بالاحترام، وإلا بينحظر حسابك.","فهمت"],
  en:["Your account is suspended","You received a warning from Duvy. Please be respectful or your account will be banned.","I understand"],
  de:["Dein Konto ist gesperrt","Du hast eine Verwarnung von Duvy erhalten. Bitte sei respektvoll, sonst wird dein Konto gesperrt.","Verstanden"],
  es:["Tu cuenta está suspendida","Has recibido una advertencia de Duvy. Sé respetuoso o tu cuenta será bloqueada.","Entendido"],
  fa:["حساب شما معلق است","از Duvy اخطار دریافت کرده‌اید. محترمانه رفتار کنید وگرنه حسابتان مسدود می‌شود.","متوجه شدم"],
  fr:["Ton compte est suspendu","Tu as reçu un avertissement de Duvy. Reste respectueux, sinon ton compte sera banni.","J'ai compris"],
  hi:["आपका खाता निलंबित है","आपको Duvy से चेतावनी मिली है। सम्मान बनाए रखें, वरना खाता बंद कर दिया जाएगा।","समझ गया"],
  id:["Akunmu ditangguhkan","Kamu mendapat peringatan dari Duvy. Bersikaplah sopan atau akunmu akan diblokir.","Saya mengerti"],
  ja:["アカウントは停止されています","Duvy から警告が届きました。相手を尊重してください。守られない場合は利用停止になります。","わかりました"],
  ko:["계정이 정지되었어요","Duvy의 경고를 받았어요. 서로 존중해 주세요. 그렇지 않으면 계정이 차단됩니다.","확인했어요"],
  pt:["A tua conta está suspensa","Recebeste um aviso do Duvy. Sê respeitoso ou a tua conta será banida.","Percebi"],
  ru:["Ваш аккаунт заблокирован","Вы получили предупреждение от Duvy. Ведите себя уважительно, иначе аккаунт будет заблокирован.","Понятно"],
  tr:["Hesabın askıya alındı","Duvy'den bir uyarı aldın. Lütfen saygılı ol, yoksa hesabın engellenecek.","Anladım"],
  zh:["你的账号已被停用","你收到了 Duvy 的警告。请保持尊重，否则账号将被封禁。","知道了"]
}).forEach(([l, s]) => { if (T[l]) Object.assign(T[l], {mod_banned:s[0], mod_warn:s[1], mod_ok:s[2]}); });

function showWarning(w){
  if (document.getElementById("askbox")) return;
  const box = el("div"), card = el("div","card"), ok = el("button","",t("mod_ok"));
  box.id = "askbox";
  card.append(el("p","",t("mod_warn")));
  if (w.note) card.append(el("p","",w.note));
  ok.onclick = ()=>{ box.remove(); rpc("ack_warning", {p_id:w.id}).catch(()=>{}); };
  card.append(ok); box.append(card); document.body.append(box);
}
let modUser = null;
const modCheck = () => {
  if (!session){ ADMIN = false; modUser = null; return; }
  if (modUser !== session.uid){ ADMIN = false; const uid = session.uid;
    rpc("am_admin").then(v => { ADMIN = !!v; modUser = uid; }).catch(()=>{}); }
  rpc("my_moderation").then(m => { if (m && m.warning) showWarning(m.warning); }).catch(()=>{});
};
setTimeout(modCheck, 1500);
setInterval(modCheck, 30000);

// شاشة المشرف بالعربية فقط (لصاحب التطبيق)
function showAdmin(){
  const home = back;
  const leave = ()=>{ if (home) home(); else route(); };
  back = leave;
  screen("المشرف", `<div class="page"><div id="stats_a"></div><div id="notice_a"></div><div id="plus_a"></div><div id="users_a"></div><div id="adm"></div><div id="note"></div></div>`, `<button id="back">${t("back")}</button>`);
  $("back").onclick = leave;
  const list = $("adm"), openRows = new Set();
  const STATUS = {new:"🔴 جديد", warned:"⚠️ انبعت إنذار", banned:"⛔ انحظر", dismissed:"✓ تم تجاهله"};
  const act = (label, cls, question, fn) => {
    const b = el("button", cls, label);
    b.onclick = async()=>{ if (await askBox(question)) run(b, async()=>{ await fn(); await load(); }); };
    return b;
  };
  const load = async()=>{
    const data = await rpc("admin_reports");
    list.replaceChildren(el("b","","التبليغات"));
    if (!data.reports.length) list.append(el("small","","ما في تبليغات"));
    // سطر صغير لكل تبليغ (الاسم والحالة)، والتفاصيل عند الضغط
    const rowOf = (key, title, small, makeCard) => {
      const wrap = el("div"), head = el("button","urow");
      head.append(el("span","",title), el("small","",small));
      const show = ()=>{ wrap.append(makeCard()); head.setAttribute("aria-expanded","true"); };
      head.onclick = ()=>{ if (openRows.delete(key)){ wrap.lastChild.remove(); head.setAttribute("aria-expanded","false"); } else { openRows.add(key); show(); } };
      wrap.append(head); if (openRows.has(key)) show();
      return wrap;
    };
    data.reports.forEach(r => list.append(rowOf("r"+r.id, (r.status === "new" ? "🔴 " : "")+r.reported, STATUS[r.status].replace(/^\S+ /, ""), ()=>{
      const card = el("div","card"), note = el("input"); note.maxLength = 500; note.placeholder = "ملاحظة (اختياري، بتظهر مع الإنذار)";
      card.append(el("b","", "#"+r.id+" · "+STATUS[r.status]),
        el("small","", new Date(r.created_at).toLocaleString("ar")),
        el("div","", "المبلِّغ: "+r.reporter), el("div","", "المبلَّغ عنه: "+r.reported+" · إنذارات سابقة: "+r.warnings+(r.banned ? " · محظور" : "")),
        el("p","", r.body ? "الرسالة: "+r.body : r.msg_kind ? "مرفق من نوع: "+r.msg_kind : "ما في نص محفوظ"));
      if (r.reason) card.append(el("small","","السبب: "+r.reason));
      const say = (action, days) => rpc("admin_act", {p_report:r.id, p_action:action, p_days:days, p_note:note.value.trim()||null});
      card.append(note,
        act("إنذار","alt","تبعت إنذار لـ "+r.reported+"؟", ()=>say("warn", null)),
        act("حظر 7 أيام","alt","تحظر "+r.reported+" 7 أيام؟", ()=>say("ban", 7)),
        act("حظر دائم","faded","تحظر "+r.reported+" بشكل دائم؟", ()=>say("ban", null)),
        act("تجاهل","faded","تتجاهل هالتبليغ؟", ()=>say("dismiss", null)));
      return card;
    })));
    list.append(el("b","","المحظورين"));
    if (!data.bans.length) list.append(el("small","","ما في محظورين"));
    data.bans.forEach(n => list.append(rowOf("b"+n.user_id, "⛔ "+n.name, n.until ? "لحد "+new Date(n.until).toLocaleDateString("ar") : "دائم", ()=>{
      const card = el("div","card");
      card.append(act("رفع الحظر","alt","ترفع الحظر عن "+n.name+"؟", ()=>rpc("admin_unban", {p_user:n.user_id})));
      return card;
    })));
  };
  load().catch(fail);
  adminStats().catch(fail);
  adminNotice().catch(fail);
  adminPlus().catch(fail);
  adminUsers().catch(fail);
}
async function adminStats(){
  const box = $("stats_a"), s = await rpc("admin_stats");
  const card = el("div","card");
  [["المستخدمين",s.users],["جدد خلال 7 أيام",s.new_week],["أزواج مرتبطين",s.couples],["مجموعات أصدقاء",s.groups],
   ["نشطين آخر 24 ساعة",s.active_day],["نشطين آخر 7 أيام",s.active_week],["تبليغات جديدة",s.new_reports]]
    .forEach(([k, v]) => card.append(el("div","",k+": "+v)));
  box.replaceChildren(el("b","","أرقام التطبيق"), card);
}
async function adminNotice(){
  const box = $("notice_a"), card = el("div","card"), cfg = await rpc("app_config"), st = deviceStatus();
  const text = el("textarea"), min = el("input"), url = el("input");
  text.maxLength = 300; text.rows = 3; text.placeholder = "نص الإعلان (حد أقصى 300 حرف)"; text.value = cfg.notice || "";
  min.type = "number"; min.dir = "ltr"; min.placeholder = "أقل نسخة مسموحة (versionCode)"; min.value = cfg.min_version || "";
  url.dir = "ltr"; url.placeholder = "رابط التحديث (Google Play أو GitHub)"; url.value = cfg.update_url || "";
  const say = m => { $("note").textContent = m; };
  const post = el("button","alt","نشر الإعلان"), off = el("button","faded","شيل الإعلان"), save = el("button","alt","حفظ إجبار التحديث");
  post.onclick = async()=>{ if (!text.value.trim()) return text.focus();
    if (await askBox("تنشر هالإعلان لكل المستخدمين؟")) run(post, async()=>{ await rpc("admin_set_notice", {p_body:text.value}); say("اننشر الإعلان"); }); };
  off.onclick = ()=>run(off, async()=>{ await rpc("admin_set_notice", {p_body:null}); text.value = ""; say("انشال الإعلان"); });
  save.onclick = async()=>{ const n = Number(min.value || 0);
    const q = n > 0 ? "بيصير كل مين نسخته أقدم من "+n+" ما يقدر يستعمل التطبيق لحد ما يحدّث. متأكد؟" : "تلغي إجبار التحديث؟";
    if (await askBox(q)) run(save, async()=>{ await rpc("admin_set_update", {p_min:n, p_url:url.value.trim() || null}); say(n > 0 ? "انحفظ إجبار التحديث" : "انلغى إجبار التحديث"); }); };
  card.append(el("small","","نسختك الحالية: "+(st && st.version ? st.version : "—")+" · الأرقام: 0.45 = 58"), text, post, off,
    el("b","","إجبار التحديث (0 = معطّل)"), min, url, save);
  box.replaceChildren(el("b","","الإعلان والتحديث"), card);
}
async function adminPlus(){
  const box = $("plus_a"), card = el("div","card"), mail = el("input"), rows = el("div");
  mail.type = "email"; mail.placeholder = "إيميل الحساب بالتطبيق"; mail.dir = "ltr";
  const draw = async()=>{
    const list = await rpc("admin_grants");
    rows.replaceChildren(...list.map(g => {
      const line = el("div"), off = el("button","faded","سحب");
      off.onclick = async()=>{ if (await askBox("تسحب Duvy+ من "+g.name+"؟")) run(off, async()=>{ await rpc("admin_revoke", {p_user:g.user_id, p_plan:g.plan}); await draw(); }); };
      line.append(el("div","",g.name+" · "+(g.plan==="group" ? "مجموعة" : "حبيبين")), el("small","",g.email), off);
      return line;
    }));
    if (!list.length) rows.append(el("small","","ما في حسابات ممنوحة"));
  };
  const give = (label, plan) => {
    const b = el("button","alt",label);
    b.onclick = ()=>{ if (!mail.value.trim()){ mail.focus(); return; }
      run(b, async()=>{ const name = await rpc("admin_grant", {p_email:mail.value.trim(), p_plan:plan}); mail.value = ""; $("note").textContent = "انمنح Duvy+ لـ "+name; await draw(); }); };
    return b;
  };
  card.append(mail, give("منح للحبيبين","couple"), give("منح لمجموعة أصدقاء","group"), rows);
  box.replaceChildren(el("b","","Duvy+ (بيشتغل لما يتشغّل القفل)"), card);
  await draw();
}
async function adminUsers(){
  const box = $("users_a"), find = el("input"), rows = el("div"), filters = el("div");
  find.placeholder = "دوّر بالاسم أو الإيميل";
  const pick = options => { const s = el("select");
    options.forEach(([v, label]) => { const o = el("option","",label); o.value = v; s.append(o); }); return s; };
  const years = pick([["","كل الأعمار"],["0-17","تحت 18"],["18-24","18 - 24"],["25-34","25 - 34"],["35-200","35 وفوق"]]),
    since = pick([["","كل تواريخ التسجيل"],["1","سجّل آخر يوم"],["7","آخر 7 أيام"],["30","آخر 30 يوم"],["90","آخر 90 يوم"]]);
  filters.append(years, since);
  const open = new Set();
  const act = (label, cls, question, fn) => {
    const b = el("button", cls, label);
    b.onclick = async()=>{ if (await askBox(question)) run(b, async()=>{ await fn(); await draw(); adminPlus().catch(fail); }); };
    return b;
  };
  const details = u => {
    const card = el("div","card"), mail = el("small","",u.email); mail.dir = "ltr";
    const tags = [u.plans.includes("couple") ? "Duvy+ حبيبين" : "", u.plans.includes("group") ? "Duvy+ مجموعة" : "",
      u.banned ? "⛔ محظور" : "", u.warnings ? "إنذارات: "+u.warnings : ""].filter(Boolean).join(" · ");
    card.append(mail, el("small","","العمر: "+u.age+" · تاريخ التسجيل: "+new Date(u.created_at).toLocaleDateString("ar")));
    if (tags) card.append(el("small","",tags));
    for (const [plan, label] of [["couple","حبيبين"],["group","مجموعة"]]){
      card.append(u.plans.includes(plan)
        ? act("سحب Duvy+ "+label, "faded", "تسحب Duvy+ من "+u.name+"؟", ()=>rpc("admin_revoke", {p_user:u.id, p_plan:plan}))
        : act("منح Duvy+ "+label, "alt", "تمنح Duvy+ لـ "+u.name+"؟", ()=>rpc("admin_grant", {p_email:u.email, p_plan:plan})));
    }
    if (!u.me){
      const say = (action, days) => rpc("admin_user_act", {p_user:u.id, p_action:action, p_days:days});
      card.append(act("إنذار","alt","تبعت إنذار لـ "+u.name+"؟", ()=>say("warn", null)));
      if (u.banned) card.append(act("رفع الحظر","alt","ترفع الحظر عن "+u.name+"؟", ()=>rpc("admin_unban", {p_user:u.id})));
      else card.append(act("حظر 7 أيام","alt","تحظر "+u.name+" 7 أيام؟", ()=>say("ban", 7)),
        act("حظر دائم","faded","تحظر "+u.name+" بشكل دائم؟", ()=>say("ban", null)));
    }
    return card;
  };
  // سطر صغير لكل مستخدم، والتفاصيل عند الضغط
  const row = u => {
    const wrap = el("div"), head = el("button","urow");
    const marks = (u.plans.length ? " 💎" : "")+(u.banned ? " ⛔" : "");
    head.append(el("span","",u.name+(u.me ? " (إنت)" : "")+marks));
    const show = ()=>{ wrap.append(details(u)); head.setAttribute("aria-expanded","true"); };
    head.onclick = ()=>{ if (open.delete(u.id)){ wrap.lastChild.remove(); head.setAttribute("aria-expanded","false"); } else { open.add(u.id); show(); } };
    wrap.append(head); if (open.has(u.id)) show();
    return wrap;
  };
  let turn = 0;
  const draw = async()=>{
    const mine = ++turn, [min, max] = years.value ? years.value.split("-").map(Number) : [null, null];
    const list = await rpc("admin_users", {p_q:find.value, p_age_min:min, p_age_max:max,
      p_since_days:since.value ? Number(since.value) : null});
    if (mine !== turn) return;
    rows.replaceChildren(...list.map(row));
    rows.prepend(el("small","", list.length >= 50 ? "أول 50 نتيجة" : "العدد: "+list.length));
  };
  let wait;
  find.oninput = ()=>{ clearTimeout(wait); wait = setTimeout(()=>draw().catch(fail), 400); };
  [years, since].forEach(s => s.onchange = ()=>draw().catch(fail));
  box.replaceChildren(el("b","","المستخدمين"), find, filters, rows);
  await draw();
}
document.head.append(Object.assign(document.createElement("style"), {textContent:
  "#adm button.urow,#users_a button.urow{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;margin:3px 0;padding:7px 12px;font-size:14px;font-weight:600;border-radius:12px}#adm .urow small,#users_a .urow small{font-weight:400;opacity:.7}#users_a select{font-size:13px;margin:2px}"}));
const addAdminButton = () => {
  const out = $("out"); if (!ADMIN || !out) return;
  const b = el("button","alt","🛡️ المشرف"); b.id = "b_admin"; b.onclick = showAdmin; out.before(b);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ open.apply(this, arguments); addAdminButton(); };
}
