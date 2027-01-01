// Email confirmation at sign-up: 6-digit code sent by Supabase ("Confirm signup" template must contain {{ .Token }})
Object.assign(T.ar, {cf_title:"تأكيد الإيميل", cf_note:"بعتنا رمز من 6 أرقام لإيميلك. اكتبه هون. شوف مجلد Spam كمان.", cf_go:"تأكيد", cf_resend:"ابعت الرمز من جديد", cf_resent:"بعتنا رمز جديد ✓"});
Object.assign(T.en, {cf_title:"Confirm your email", cf_note:"We sent a 6-digit code to your email. Enter it here. Check Spam too.", cf_go:"Confirm", cf_resend:"Send the code again", cf_resent:"New code sent ✓"});
function showConfirm(email, fresh){
  back = ()=>showAuth(false);
  screen(t("cf_title"), `<div class="page">
    <small>${t("cf_note")}</small>
    <small dir="ltr"><b>${email}</b></small>
    <input id="cf_code" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456">
    <button id="cf_go">${t("cf_go")}</button>
    <button class="alt" id="cf_resend">${t("cf_resend")}</button>
    <button class="faded" id="cf_back">${t("back")}</button></div>`);
  $("cf_back").onclick = ()=>showAuth(false);
  $("cf_code").focus();
  $("cf_code").addEventListener("paste", () => setTimeout(() => { if (/^\d{6,8}$/.test(latin($("cf_code").value).replace(/\s/g,""))) $("cf_go").click(); }, 80));
  if (!fresh) api("/auth/v1/resend", {json:{type:"signup", email}}).catch(()=>{});
  $("cf_resend").onclick = e => run(e.target, async()=>{
    await api("/auth/v1/resend", {json:{type:"signup", email}});
    $("err").textContent = t("cf_resent");
  });
  $("cf_go").onclick = e => run(e.target, async()=>{
    const token = latin($("cf_code").value).replace(/\s/g,"");
    if (!/^\d{6,8}$/.test(token)) throw new Error(t("code_bad"));
    keep(null);
    let data;
    try { data = await api("/auth/v1/verify", {json:{type:"signup", email, token}}); }
    catch(err){ throw new Error(err instanceof TypeError ? t("net") : t("code_bad")); }
    if (!data || !data.access_token) throw new Error(t("code_bad"));
    keep(data); localStorage.setItem("hasAccount","1"); await route();
  });
}
