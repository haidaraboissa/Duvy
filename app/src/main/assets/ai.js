/* Duvy AI: animated robot (mini button next to the mood icon + full screen) — couple mode only. */
(() => {
  const G = "#7dff4f";
  Object.assign(T.ar, {ai_t:"مساعد Duvy", ai_hi:"أهلين! أنا مساعدكم. شو بدكم نعمل اليوم؟", ai_activity:"نشاط", ai_gift:"هدية", ai_question:"سؤال", ai_date:"موعد", ai_talk:"حوار",
    ai_ph:"اكتب للمساعد…", ai_left:"باقي {n} طلبات اليوم", ai_none:"خلصت طلبات اليوم، هي اقتراحات جاهزة 💚", ai_think:"عم فكّر…", ai_err:"ما قدرت أرد هلق، جرّب بعد شوي",
    ai_share:"اسمح للمساعد يقرأ آخر رسائلنا", ai_share_sub:"اختياري. ما بيشتغل إلا إذا وافق الاثنين، وبتقدر تسحب موافقتك بأي وقت. بتنبعت آخر 30 رسالة بس مع كل طلب ولا بتنحفظ.",
    ai_share_on:"موافقتك مفعّلة", ai_share_wait:"بانتظار موافقة شريكك", ai_share_both:"مفعّلة عند الاثنين ✓",
    ai_data:"المساعد بيشوف نشاطكم بس (ألعاب، أغاني، هدايا، أيام سوا). ما بيشوف الدورة الشهرية ولا أي بيانات صحية ولا رسائلكم إلا إذا وافقتوا.",
    ai_report:"إبلاغ عن هالرد", ai_report_b:"أبلغ عن رد من مساعد Duvy:", ai_mini:"المساعد"});
  Object.assign(T.en, {ai_t:"Duvy assistant", ai_hi:"Hi! I'm your assistant. What shall we do today?", ai_activity:"Activity", ai_gift:"Gift", ai_question:"Question", ai_date:"Date", ai_talk:"Talk",
    ai_ph:"Write to the assistant…", ai_left:"{n} requests left today", ai_none:"Today's requests are used up, here are ready ideas 💚", ai_think:"Thinking…", ai_err:"Couldn't answer right now, try again soon",
    ai_share:"Let the assistant read our latest messages", ai_share_sub:"Optional. Works only if both of you agree, and you can withdraw anytime. Only the last 30 messages are sent per request and never stored.",
    ai_share_on:"Your consent is on", ai_share_wait:"Waiting for your partner", ai_share_both:"On for both ✓",
    ai_data:"The assistant sees your activity only (games, songs, gifts, days together). It never sees cycle or health data, nor your messages unless you both agree.",
    ai_report:"Report this reply", ai_report_b:"Reporting a Duvy assistant reply:", ai_mini:"Assistant"});

  const heart = (x, y, s, cls = "") => `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0 14 C-22 -2 -14 -26 0 -14 C14 -26 22 -2 0 14Z" fill="${G}"/>`;
  const css = document.createElement("style");
  css.textContent = `
  .rb{position:relative;aspect-ratio:1.28;width:100%;max-width:360px;margin:0 auto;filter:drop-shadow(0 10px 18px #0005)}
  .rb .head{position:absolute;inset:6% 6% 0;border-radius:34% / 30%;background:linear-gradient(160deg,#fff,#d9dde6);box-shadow:inset 0 -8px 14px #0002,inset 0 4px 8px #fff}
  .rb .ear{position:absolute;top:36%;width:5%;height:24%;background:#2c3038;border-radius:8px}.rb .ear::after{content:"";position:absolute;inset:25% 25%;border-radius:6px;background:${G};box-shadow:0 0 8px ${G}}
  .rb .ear.l{left:1%}.rb .ear.r{right:1%}
  .rb .ant{position:absolute;left:50%;top:0;width:3px;height:9%;background:#cfd4de;margin-left:-1.5px}.rb .ant::before{content:"";position:absolute;left:50%;top:-5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:${G};box-shadow:0 0 12px ${G};animation:rbPulse 1.6s ease-in-out infinite}
  .rb .scr{position:absolute;inset:16% 14% 14%;border-radius:22%/26%;background:radial-gradient(ellipse at 50% 40%,#0b1a0e,#030504);box-shadow:inset 0 0 18px #000,0 0 0 4px #2a2e36;overflow:hidden;color:${G};font-family:ui-monospace,Menlo,monospace;text-shadow:0 0 6px ${G}}
  .rb .eyes{position:absolute;left:0;right:0;top:20%;height:46%;transition:top .5s,height .5s,transform .5s}
  .rb .eyes svg{width:100%;height:100%;overflow:visible}
  .rb .eyes .e{transform-box:fill-box;transform-origin:50% 55%;animation:rbBlink 4.6s infinite;filter:drop-shadow(0 0 7px ${G})}
  .rb .smile{position:absolute;left:38%;right:38%;top:72%;height:8%;border-bottom:3px solid ${G};border-radius:0 0 50% 50%;box-shadow:0 6px 8px -6px ${G};transition:opacity .4s}
  .rb .tag{position:absolute;font-size:clamp(6px,1.9vw,9px);line-height:1.2;opacity:.8;letter-spacing:.5px}.rb .tag.a{left:6%;top:8%}.rb .tag.b{right:6%;top:8%;text-align:right}
  .rb .fl{position:absolute;bottom:-10%;font-size:clamp(8px,2.6vw,13px);opacity:0;animation:rbFloat 5s linear infinite}
  .rb .txt{position:absolute;left:7%;right:7%;top:36%;bottom:6%;overflow:hidden;font-size:clamp(11px,3.5vw,15px);line-height:1.55;text-align:center;direction:rtl;opacity:0;transition:opacity .3s;font-family:inherit;display:flex;align-items:center;justify-content:center}
  .rb.talk .eyes{top:5%;height:26%}.rb.talk .smile{opacity:0}.rb.talk .txt{opacity:1}.rb.talk .tag{opacity:.35}
  .rb .nm{position:absolute;left:0;right:0;bottom:3%;text-align:center;font-size:clamp(6px,1.9vw,9px);opacity:.7}
  @keyframes rbBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
  @keyframes rbPulse{0%,100%{opacity:.5}50%{opacity:1}}
  @keyframes rbFloat{0%{transform:translateY(0) scale(.7);opacity:0}15%{opacity:.9}100%{transform:translateY(-190px) scale(1.2);opacity:0}}
  .rb .caret::after{content:"▌";animation:rbPulse .8s steps(2) infinite}
  #aimini{display:flex;align-items:center;justify-content:center;padding:0;width:76px;height:60px;border-radius:18px;background:linear-gradient(160deg,#fff,#d9dde6)!important;box-shadow:0 4px 10px #0004;border:0;position:relative}
  #aimini .ms{position:absolute;inset:11% 12% 12%;border-radius:10px;background:#050806;overflow:hidden}
  #aimini svg{width:100%;height:100%}
  #aimini .e{transform-box:fill-box;transform-origin:50% 55%;animation:rbBlink 4.6s infinite;filter:drop-shadow(0 0 3px ${G})}
  #aimini .h{animation:rbMini 3s ease-in-out infinite;opacity:0}#aimini .h2{animation-delay:1.4s}
  @keyframes rbMini{0%{transform:translateY(8px);opacity:0}30%{opacity:.9}100%{transform:translateY(-10px);opacity:0}}
  #aiscr{display:flex;flex-direction:column;gap:10px}
  #aiscr .chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}#aiscr .chips button{padding:6px 12px;min-height:0;font-size:14px;border-radius:16px}
  #aiscr .row2{display:flex;gap:6px}#aiscr .row2 input{flex:1;min-width:0}
  #aiscr small{opacity:.75;text-align:center}
  #aiscr .share{padding:10px;border-radius:14px;background:#00000014;display:flex;flex-direction:column;gap:6px}
  #aiscr .share label{display:flex;gap:8px;align-items:center;font-weight:700}#aiscr .share input{width:auto;flex:none;box-shadow:none}`;
  document.head.append(css);

  function robot(withText){
    const w = el("div", "rb");
    const eyes = `<svg viewBox="0 0 200 90"><g class="e">${heart(55, 45, 1.9)}</g><g class="e">${heart(145, 45, 1.9)}</g></svg>`;
    let fl = ""; for (let i = 0; i < 6; i++) fl += `<span class="fl" style="left:${8 + i * 15}%;animation-delay:${i * .9}s">♥</span>`;
    w.innerHTML = `<div class="ant"></div><div class="head"></div><div class="ear l"></div><div class="ear r"></div>
      <div class="scr"><div class="tag a">♡ LOVE MODE<br>ON</div><div class="tag b">♡♡♡<br>STATUS<br>HAPPY</div>${fl}
      <div class="eyes">${eyes}</div><div class="smile"></div><div class="txt"><span class="t"></span></div><div class="nm">DUVY ♡</div></div>`;
    return w;
  }
  function typeInto(w, text){
    const t = w.querySelector(".t"), box = w.querySelector(".txt");
    w.classList.add("talk"); t.textContent = ""; t.classList.add("caret"); let i = 0;
    clearInterval(w._ti);
    w._ti = setInterval(() => { if (!document.body.contains(w)){ clearInterval(w._ti); return; } i += 2; t.textContent = text.slice(0, i); if (i >= text.length){ clearInterval(w._ti); t.classList.remove("caret"); } }, 28);
  }
  function miniButton(){
    const b = el("button", "", ""); b.id = "aimini"; b.setAttribute("aria-label", t("ai_mini"));
    b.innerHTML = `<span class="ms"><svg viewBox="0 0 60 34"><g class="e">${heart(18, 17, .72)}</g><g class="e">${heart(42, 17, .72)}</g>
      <text class="h" x="6" y="30" font-size="7" fill="${G}">♥</text><text class="h h2" x="48" y="30" font-size="7" fill="${G}">♥</text></svg></span>`;
    b.onclick = showAI;
    return b;
  }

  async function ask(body){
    const r = await fetch(CONFIG.url + "/functions/v1/duvy-intelligence", {method:"POST", headers:{"Content-Type":"application/json", apikey:CONFIG.key, Authorization:"Bearer " + session.access_token}, body: JSON.stringify(body)});
    if (r.status === 401 && session){ await refresh(); return ask(body); }
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }

  window.showAI = function(){
    back = showHome;
    screen(t("ai_t"), `<div class="page" id="aiscr"><div id="rbox"></div>
      <div class="chips" id="chips"></div>
      <div class="row2"><input id="ai_in" maxlength="300" placeholder="${t("ai_ph")}"><button id="ai_go">${t("send")}</button></div>
      <small id="ai_left"></small>
      <div class="share"><label><input type="checkbox" id="ai_sh">${t("ai_share")}</label><small id="ai_shs"></small><small>${t("ai_share_sub")}</small></div>
      <small>${t("ai_data")}</small><button class="faded" id="ai_rep" hidden>${t("ai_report")}</button></div>`, `<button id="back">${t("back")}</button>`);
    $("back").onclick = showHome;
    const rb = robot(); $("rbox").append(rb); typeInto(rb, t("ai_hi"));
    let chat = [], last = "", busy = false;
    const upd = s => { if (!s) return; $("ai_left").textContent = s.left > 0 ? t("ai_left").replace("{n}", s.left) : t("ai_none");
      $("ai_sh").checked = !!s.mine; $("ai_shs").textContent = s.mine && s.partner ? t("ai_share_both") : s.mine ? t("ai_share_wait") : ""; };
    rpc("ai_state").then(upd).catch(()=>{});
    $("ai_sh").onchange = async e => { try { await rpc("ai_set_share", {p_on: e.target.checked}); upd(await rpc("ai_state")); } catch(x){ e.target.checked = !e.target.checked; } };
    const go = async (topic, text) => {
      if (busy) return; busy = true; typeInto(rb, t("ai_think"));
      try {
        const r = await ask({topic, text, chat});
        last = r.text; chat.push(...(text ? [{r:"user", t:text}] : []), {r:"ai", t:r.text}); typeInto(rb, r.text);
        $("ai_rep").hidden = false; if (typeof r.left === "number") $("ai_left").textContent = r.left > 0 ? t("ai_left").replace("{n}", r.left) : t("ai_none");
      } catch(e){ typeInto(rb, t("ai_err")); }
      busy = false;
    };
    ["activity","gift","question","date","talk"].forEach(k => { const b = el("button","alt",t("ai_" + k)); b.onclick = () => go(k, ""); $("chips").append(b); });
    $("ai_go").onclick = () => { const v = $("ai_in").value.trim(); if (!v) return; $("ai_in").value = ""; go("talk", v); };
    $("ai_in").onkeydown = e => { if (e.key === "Enter") $("ai_go").click(); };
    $("ai_rep").onclick = () => nat({cmd:"mail", subject:"AI report", body: t("ai_report_b") + "\n\n" + last});
  };

  const open = window.showHome;
  window.showHome = function(){
    open.apply(this, arguments);
    const r = $("sideR"); if (!r || $("aimini") || !couple || me.mode === "friends") return;
    r.style.gap = "6px"; r.prepend(miniButton());
  };
  window.__ai = {robot, typeInto};
})();
