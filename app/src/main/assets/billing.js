// Duvy+ subscriptions via Google Play Billing (native bridge) + server verification
Object.assign(T.ar, {bl_btn:"✨ Duvy+ الاشتراك", bl_title:"Duvy+",
  bl_couple:"للحبيبين", bl_couple_d:"حساب واحد بيفعّل Duvy+ للاثنين", bl_friends:"للأصدقاء", bl_friends_d:"حساب واحد بيفعّل Duvy+ لكل مجموعة الأصدقاء",
  bl_month:"/ شهرياً", bl_sub:"اشترك", bl_restore:"استرجاع اشتراكي", bl_manage:"إدارة الاشتراك بـ Google Play",
  bl_on:"عندك Duvy+ فعّال ✓", bl_na:"الاشتراك متاح بس من نسخة Google Play.", bl_wait:"عم نتأكد من الدفع…", bl_done:"تم تفعيل Duvy+ ✓",
  bl_fail:"ما قدرنا نأكد الدفع. جرب «استرجاع اشتراكي» بعد شوي.", bl_pending:"الدفع قيد المعالجة، رح يتفعّل أوتوماتيك.", bl_none:"ما لقينا اشتراك على حسابك بـ Google Play."});
Object.assign(T.en, {bl_btn:"✨ Duvy+ subscription", bl_title:"Duvy+",
  bl_couple:"For couples", bl_couple_d:"One account unlocks Duvy+ for both of you", bl_friends:"For friends", bl_friends_d:"One account unlocks Duvy+ for the whole friends group",
  bl_month:"/ month", bl_sub:"Subscribe", bl_restore:"Restore my subscription", bl_manage:"Manage subscription in Google Play",
  bl_on:"Duvy+ is active ✓", bl_na:"Subscriptions are only available in the Google Play version.", bl_wait:"Confirming payment…", bl_done:"Duvy+ activated ✓",
  bl_fail:"Could not confirm the payment. Try “Restore my subscription” in a moment.", bl_pending:"Payment is pending, Duvy+ will turn on automatically.", bl_none:"No subscription found on your Google Play account."});

const BILL_PLANS = [["duvy_plus_couple","bl_couple","bl_couple_d","2.99"], ["duvy_plus_friends","bl_friends","bl_friends_d","3.99"]];
let billPrices = {}, billFrom = null, billManual = false;
const billNative = () => typeof native === "function" && location.host.indexOf("appassets") >= 0;
const billMsg = m => { const e = $("bl_msg"); if (e) e.textContent = m; };

async function billVerify(p){
  if (p.state !== "purchased") { if (billManual) billMsg(t("bl_pending")); return; }
  const key = "billok_" + p.token.slice(-20);
  let r;
  try { r = await api("/functions/v1/verify-purchase", {json:{sku:p.sku, token:p.token}}); }
  catch(e){ if (billManual) billMsg(t("bl_fail")); return; }
  if (r && r.ok) {
    if (!p.acked) native({cmd:"bill_ack", token:p.token});
    try { localStorage.setItem(key, "1"); } catch(e){}
    if (typeof plusRefresh === "function") plusRefresh();
    if (billManual) { billMsg(t("bl_done")); if (typeof showPlusScreen === "function") setTimeout(()=>showPlusScreen(billFrom), 700); }
  } else if (billManual) billMsg(t("bl_fail"));
}

window.__bill = o => {
  if (o.type === "products") { billPrices = o.prices || {}; if ($("bl_c")) fillPrices(); }
  else if (o.type === "purchases") {
    const list = o.list || [];
    if (!list.length && billManual && o.kind === "restore") billMsg(t("bl_none"));
    list.forEach(billVerify);
  }
  else if (o.type === "cancel") billMsg("");
  else if (o.error && billManual) billMsg(t("bl_fail"));
};

function fillPrices(){
  for (const [sku,,, def] of BILL_PLANS) { const e = $("bp_"+sku); if (e) e.textContent = (billPrices[sku] || "$"+def) + " " + t("bl_month"); }
}

function showPlusScreen(from){
  billFrom = from; back = from;
  const on = typeof PLUS !== "undefined" && PLUS && PLUS.plus;
  const cards = BILL_PLANS.map(([sku,n,d]) => `<div class="card"><b>${t(n)}</b><div>${t(d)}</div>
    <div dir="auto" id="bp_${sku}" style="margin:6px 0"></div>
    <button class="faded" data-sku="${sku}">${t("bl_sub")}</button></div>`).join("");
  screen(t("bl_title"), `<div class="page" id="bl_c">${on ? `<p><b>${t("bl_on")}</b></p>` : ""}
    ${on ? "" : cards}
    <p id="bl_msg" style="min-height:1.4em"></p>
    <button class="alt" id="bl_rs">${t("bl_restore")}</button>
    <button class="alt" id="bl_mg">${t("bl_manage")}</button>
    <button class="alt" id="bl_back">${t("back")}</button></div>`);
  fillPrices();
  $("bl_back").onclick = from;
  $("bl_mg").onclick = () => native({cmd:"openurl", url:"https://play.google.com/store/account/subscriptions"});
  if (!billNative()) { billMsg(t("bl_na")); return; }
  billManual = true;
  native({cmd:"bill_products"});
  $("bl_rs").onclick = () => { billMsg(t("bl_wait")); native({cmd:"bill_restore"}); };
  document.querySelectorAll("[data-sku]").forEach(b => b.onclick = async () => {
    try {
      const u = await api("/auth/v1/user");
      billMsg(t("bl_wait"));
      native({cmd:"bill_buy", sku:b.dataset.sku, account:u.id});
    } catch(e){ billMsg(t("bl_fail")); }
  });
}

const addBillButton = () => {
  const out = $("out"); if (!out || $("b_bill")) return;
  const b = el("button","faded",t("bl_btn")); b.id = "b_bill";
  const here = window.__lastSettings || showSettings;
  b.onclick = () => showPlusScreen(here);
  out.parentNode.append(b);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ open.apply(this, arguments); addBillButton(); };
}

// silent restore once per app launch after login
let billBoot = setInterval(async () => {
  if (!billNative() || typeof session === "undefined" || !session) return;
  clearInterval(billBoot);
  billManual = false;
  native({cmd:"bill_restore"});
}, 4000);
