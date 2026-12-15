// حذف الحساب نهائياً من التطبيق (شرط Google Play)
Object.assign(T.ar, {del_btn:"🗑️ حذف حسابي", del_title:"حذف الحساب",
  del_info:"رح تنمسح كل بياناتك نهائياً: الحساب والرسائل والصور والتسجيلات والهدايا. وإذا كنت مرتبط بحبيب أو صديق، الدردشة بتختفي عنده كمان. ما في رجعة.",
  del_pass:"اكتب كلمة السر لتأكيد الحذف", del_go:"احذف حسابي نهائياً", del_ask:"متأكد 100%؟ ما في رجعة بعد الحذف.", del_bad:"كلمة السر غلط", del_done:"انحذف حسابك ✓"});
Object.assign(T.en, {del_btn:"🗑️ Delete my account", del_title:"Delete account",
  del_info:"All your data will be permanently erased: account, messages, photos, recordings and gifts. If you are linked with a partner or friend, the chat disappears for them too. This cannot be undone.",
  del_pass:"Enter your password to confirm", del_go:"Delete my account forever", del_ask:"Are you 100% sure? This cannot be undone.", del_bad:"Wrong password", del_done:"Your account was deleted ✓"});

function showDelete(from){
  back = from;
  screen(t("del_title"), `<div class="page">
    <p>${t("del_info")}</p>
    <input id="dl_pass" type="password" dir="ltr" autocomplete="current-password" placeholder="${t("del_pass")}">
    <button class="faded" id="dl_go">${t("del_go")}</button>
    <button class="alt" id="dl_back">${t("back")}</button></div>`);
  $("dl_back").onclick = from;
  $("dl_go").onclick = e => run(e.target, async()=>{
    const password = $("dl_pass").value;
    if (!password) throw new Error(t("del_pass"));
    const user = await api("/auth/v1/user");
    try { await api("/auth/v1/token?grant_type=password", {json:{email:user.email, password}}); }
    catch(err){ throw err instanceof TypeError ? err : new Error(t("del_bad")); }
    if (!await askBox(t("del_ask"))) return;
    try {
      const paths = await rpc("my_media_paths");
      for (const p of paths||[]) { try { await api("/storage/v1/object/media/"+p, {method:"DELETE"}); } catch(e){} }
    } catch(e){}
    await rpc("delete_my_account");
    keep(null); me = null;
    showAuth(false); if ($("err")) $("err").textContent = t("del_done");
  });
}
const addDeleteButton = () => {
  const out = $("out"); if (!out) return;
  const b = el("button","faded",t("del_btn")); b.id = "b_del";
  const here = window.__lastSettings || showSettings;
  b.onclick = () => showDelete(here);
  out.parentNode.append(b);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ window.__lastSettings = window[name]; open.apply(this, arguments); addDeleteButton(); };
}

// رابط سياسة الخصوصية بالإعدادات
Object.assign(T.ar, {pp_btn:"سياسة الخصوصية"}); Object.assign(T.en, {pp_btn:"Privacy policy"});
const PRIVACY_URL = "https://haidaraboissa.github.io/Duvy/privacy.html";
const addPrivacyButton = () => {
  const out = $("out"); if (!out || $("b_pp")) return;
  const b = el("button","alt",t("pp_btn")); b.id = "b_pp";
  b.onclick = () => { if (typeof native==="function") native({cmd:"openurl", url:PRIVACY_URL}); else window.open(PRIVACY_URL); };
  out.parentNode.append(b);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ open.apply(this, arguments); addPrivacyButton(); };
}
