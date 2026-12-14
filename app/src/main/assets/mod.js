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
  screen("المشرف", `<div class="page"><div id="adm"></div><div id="note"></div></div>`, `<button id="back">${t("back")}</button>`);
  $("back").onclick = leave;
  const list = $("adm");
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
    data.reports.forEach(r => {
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
      list.append(card);
    });
    list.append(el("b","","المحظورين"));
    if (!data.bans.length) list.append(el("small","","ما في محظورين"));
    data.bans.forEach(n => {
      const card = el("div","card");
      card.append(el("div","", n.name+" · "+(n.until ? "لحد "+new Date(n.until).toLocaleDateString("ar") : "دائم")),
        act("رفع الحظر","alt","ترفع الحظر عن "+n.name+"؟", ()=>rpc("admin_unban", {p_user:n.user_id})));
      list.append(card);
    });
  };
  load().catch(fail);
}
const addAdminButton = () => {
  const out = $("out"); if (!ADMIN || !out) return;
  const b = el("button","alt","🛡️ المشرف"); b.id = "b_admin"; b.onclick = showAdmin; out.before(b);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ open.apply(this, arguments); addAdminButton(); };
}
