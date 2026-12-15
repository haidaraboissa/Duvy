// نسيت كلمة السر: رمز على الإيميل ثم كلمة جديدة (بلا تغيير بقاعدة البيانات)
Object.assign(T.ar, {forgot:"نسيت كلمة السر؟", fg_title:"استعادة كلمة السر", fg_send:"ابعتلي الرمز", fg_sent:"بعتنا رمز لإيميلك. شوف كمان مجلد Spam.",
  fg_code:"الرمز من الإيميل", fg_new:"كلمة السر الجديدة (6 خانات عالأقل)", fg_save:"غيّر كلمة السر", fg_phone:"هالحساب مسجّل برقم هاتف، واستعادة كلمة السر بتحتاج إيميل حقيقي.", fg_done:"انغيّرت كلمة السر ✓"});
Object.assign(T.en, {forgot:"Forgot password?", fg_title:"Reset password", fg_send:"Send me the code", fg_sent:"We sent a code to your email. Check Spam too.",
  fg_code:"Code from the email", fg_new:"New password (at least 6 characters)", fg_save:"Change password", fg_phone:"This account uses a phone number, and password reset needs a real email.", fg_done:"Password changed ✓"});

function showForgot(){
  back = ()=>showAuth(false);
  screen(t("fg_title"), `<div class="page">
    <input id="fg_mail" dir="ltr" inputmode="email" autocapitalize="off" autocomplete="username" placeholder="${t("email")}">
    <button id="fg_go">${t("fg_send")}</button>
    <div id="fg_step" hidden>
      <small id="fg_note"></small>
      <input id="fg_code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" placeholder="${t("fg_code")}">
      <input id="fg_pass" type="password" dir="ltr" placeholder="${t("fg_new")}">
      <button id="fg_save">${t("fg_save")}</button>
    </div>
    <button class="alt" id="fg_back">${t("back")}</button></div>`);
  $("fg_back").onclick = ()=>showAuth(false);
  const mail = ()=>loginName($("fg_mail").value);
  $("fg_go").onclick = e => run(e.target, async()=>{
    const email = mail();
    if (!email) throw new Error(t("bad_id"));
    if (email.endsWith("@phone.duvy.app")) throw new Error(t("fg_phone"));
    await api("/auth/v1/recover", {json:{email}});
    $("fg_note").textContent = t("fg_sent"); $("fg_step").hidden = false; $("fg_code").focus();
  });
  $("fg_save").onclick = e => run(e.target, async()=>{
    const email = mail(), token = latin($("fg_code").value).replace(/\s/g,""), password = $("fg_pass").value;
    if (!/^\d{6,8}$/.test(token)) throw new Error(t("code_bad"));
    if (password.length < 6) throw new Error(t("short"));
    keep(null);
    let data;
    try { data = await api("/auth/v1/verify", {json:{type:"recovery", email, token}}); }
    catch(err){ throw new Error(err instanceof TypeError ? t("net") : t("code_bad")); }
    keep(data);
    try { await api("/auth/v1/user", {method:"PUT", json:{password}}); }
    catch(err){ keep(null); throw err; }
    $("err").textContent = t("fg_done"); await route();
  });
}
const showAuthBase = window.showAuth;
window.showAuth = function(){
  showAuthBase.apply(this, arguments);
  const swap = $("swap"), login = swap && swap.textContent === t("nohave");
  if (!login) return;
  const b = el("button","faded",t("forgot")); b.id = "forgot"; b.onclick = showForgot; swap.after(b);
};
