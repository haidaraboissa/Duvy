/* Duvy AI: animated robot (mini button on home + full screen) — couple mode only. */
(() => {
  const G = "#7dff4f";
  Object.assign(T.ar, {ai_t:"المساعد العاطفي", ai_hi:"أهلاً، أنا مساعدك العاطفي الذكي. أعطيك ما تحتاجه ليوم جميل جديد في علاقتكما 💚",
    ai_ph:"اطلب ما تريد، مثلاً: ماذا نفعل اليوم؟", ai_left:"باقي {n} من {l} اليوم", ai_left_free:"باقي {n} من {l} اليوم · مع Plus: {p} يومياً 💎", ai_none:"خلصت طلبات اليوم، هي اقتراحات جاهزة 💚", ai_think:"أفكّر…", ai_err:"ما قدرت أرد هلق، جرّب بعد شوي",
    ai_share:"اسمح للمساعد يقرأ آخر رسائلنا", ai_share_sub:"اختياري، بموافقة الاثنين، وبتسحبها بأي وقت.",
    ai_share_wait:"بانتظار موافقة شريكك", ai_share_both:"مفعّلة عند الاثنين ✓",
    ai_data:"المساعد بيشوف نشاطكم بس، وبيقرأ الرسائل إذا وافق الاثنين.",
    ai_report:"إبلاغ عن هالرد", ai_report_b:"أبلغ عن رد من مساعد Duvy:", ai_mini:"المساعد"});
  Object.assign(T.en, {ai_t:"Emotional assistant", ai_hi:"Hi, I'm your smart emotional assistant. I bring what you need for a lovely new day together 💚",
    ai_ph:"Ask anything, e.g. what shall we do today?", ai_left:"{n} of {l} left today", ai_left_free:"{n} of {l} left today · With Plus: {p} daily 💎", ai_none:"Today's requests are used up, here are ready ideas 💚", ai_think:"Thinking…", ai_err:"Couldn't answer right now, try again soon",
    ai_share:"Let the assistant read our latest messages", ai_share_sub:"Optional, needs both of you, withdraw anytime.",
    ai_share_wait:"Waiting for your partner", ai_share_both:"On for both ✓",
    ai_data:"The assistant sees your activity only, and reads messages only if you both agree.",
    ai_report:"Report this reply", ai_report_b:"Reporting a Duvy assistant reply:", ai_mini:"Assistant"});

  const HP = "M0 14 C-22 -2 -14 -26 0 -14 C14 -26 22 -2 0 14Z";
  const heart = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${HP}" fill="${G}"/>
    <ellipse cx="-9" cy="-10.5" rx="4.6" ry="2.8" fill="#f6ffe9" opacity=".92" transform="rotate(-32 -9 -10.5)"/><circle cx="-3.4" cy="-5" r="1.5" fill="#f6ffe9" opacity=".85"/><circle cx="9" cy="-9" r="1.2" fill="#f6ffe9" opacity=".6"/></g>`;
  const css = document.createElement("style");
  css.textContent = `
  .rb{position:relative;aspect-ratio:1248/832;width:100%;max-width:420px;margin:0 auto;border-radius:22px;overflow:hidden;background:#0d1117 url(img/robot.webp) center/100% 100% no-repeat;box-shadow:0 10px 24px #0006}
  .rb .scr{position:absolute;left:18.4%;top:13%;width:63.2%;height:71%;border-radius:12%/16%;background:radial-gradient(ellipse at 50% 40%,#08150b,#020403);box-shadow:inset 0 0 22px #000;overflow:hidden;color:${G};text-shadow:0 0 6px ${G}}
  .rb .eyes{position:absolute;left:0;right:0;top:20%;height:44%;transition:top .5s,height .5s}
  .rb .eyes svg{width:100%;height:100%;overflow:visible}
  .rb .eyes .e{transform-box:fill-box;transform-origin:50% 55%;animation:rbBlink 4.6s infinite;filter:drop-shadow(0 0 9px ${G})}
  .rb .smile{position:absolute;left:39%;right:39%;bottom:8%;height:7%;border-bottom:3.5px solid ${G};border-radius:0 0 50% 50%;box-shadow:0 6px 9px -6px ${G}}
  .rb .fl{position:absolute;bottom:-10%;font-size:clamp(8px,2.6vw,13px);opacity:0;animation:rbFloat 5s linear infinite;pointer-events:none}
  .rb .txt{position:absolute;left:5%;right:5%;top:32%;bottom:20%;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:${G}66 transparent;font-size:clamp(11px,3.6vw,16px);line-height:1.65;text-align:center;direction:rtl;opacity:0;transition:opacity .3s;display:flex;flex-direction:column}
  .rb .txt::-webkit-scrollbar{width:4px}.rb .txt::-webkit-scrollbar-thumb{background:${G}66;border-radius:4px}
  .rb .txt .t{margin:auto 0;width:100%}
  .rb.talk .eyes{top:3%;height:26%}.rb.talk .txt{opacity:1}
  @keyframes rbBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
  @keyframes rbPulse{0%,100%{opacity:.5}50%{opacity:1}}
  @keyframes rbFloat{0%{transform:translateY(0) scale(.7);opacity:0}15%{opacity:.55}100%{transform:translateY(-190px) scale(1.2);opacity:0}}
  .rb .caret::after{content:"▌";animation:rbPulse .8s steps(2) infinite}
  #aimini{display:flex;align-items:center;justify-content:center;padding:0;width:82px;height:63px;border-radius:16px;background:#0d1117 url(img/robot_head.webp) center/cover no-repeat!important;box-shadow:0 4px 10px #0004;border:0;position:relative;overflow:hidden}
  #aimini .ms{position:absolute;left:19%;top:16%;width:62%;height:62%;border-radius:9px;background:radial-gradient(#08150b,#020403);overflow:hidden}
  #aimini svg{width:100%;height:100%}
  #aimini .e{transform-box:fill-box;transform-origin:50% 55%;animation:rbBlink 4.6s infinite;filter:drop-shadow(0 0 3px ${G})}
  #aimini .h{animation:rbMini 3s ease-in-out infinite;opacity:0}#aimini .h2{animation-delay:1.4s}
  @keyframes rbMini{0%{transform:translateY(8px);opacity:0}30%{opacity:.9}100%{transform:translateY(-10px);opacity:0}}
  #aiscr{display:flex;flex-direction:column;gap:10px}
  #aiscr .row2{display:flex;gap:6px}#aiscr .row2 input{flex:1;min-width:0}
  #aiscr small{opacity:.75;text-align:center}
  #aiscr .share{padding:10px;border-radius:14px;background:#00000014;display:flex;flex-direction:column;gap:6px}
  #aiscr .share label{display:flex;gap:8px;align-items:center;font-weight:700}#aiscr .share input{width:auto;flex:none;box-shadow:none}`;
  document.head.append(css);

  function robot(){
    const w = el("div", "rb");
    const eyes = `<svg viewBox="0 0 200 90"><g class="e">${heart(46, 45, 2.0)}</g><g class="e">${heart(154, 45, 2.0)}</g></svg>`;
    let fl = ""; for (let i = 0; i < 4; i++) fl += `<span class="fl" style="left:${10 + i * 22}%;animation-delay:${i * 1.2}s">♥</span>`;
    w.innerHTML = `<div class="scr">${fl}<div class="eyes">${eyes}</div><div class="txt"><div class="t"></div></div><div class="smile"></div></div>`;
    return w;
  }
  function typeInto(w, text){
    const t = w.querySelector(".t"), box = w.querySelector(".txt");
    w.classList.add("talk"); t.textContent = ""; t.classList.add("caret"); let i = 0, manual = false;
    box.scrollTop = 0; box.ontouchstart = () => { manual = true; };
    const step = Math.max(2, Math.ceil(text.length / 200));
    clearInterval(w._ti);
    w._ti = setInterval(() => { if (!document.body.contains(w)){ clearInterval(w._ti); return; } i += step; t.textContent = text.slice(0, i); if (!manual) box.scrollTop = box.scrollHeight; if (i >= text.length){ clearInterval(w._ti); t.classList.remove("caret"); } }, 28);
  }
  function miniButton(){
    const b = el("button", "", ""); b.id = "aimini"; b.setAttribute("aria-label", t("ai_mini"));
    b.innerHTML = `<span class="ms"><svg viewBox="0 0 60 34"><g class="e">${heart(15, 14, .78)}</g><g class="e">${heart(45, 14, .78)}</g>
      <path d="M23 27 Q30 32 37 27" fill="none" stroke="${G}" stroke-width="1.8" stroke-linecap="round"/>
      <text class="h" x="4" y="30" font-size="6" fill="${G}">♥</text><text class="h h2" x="51" y="30" font-size="6" fill="${G}">♥</text></svg></span>`;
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
      <div class="row2"><input id="ai_in" maxlength="300" placeholder="${t("ai_ph")}"><button id="ai_go">${t("send")}</button></div>
      <small id="ai_left"></small>
      <div class="share"><label><input type="checkbox" id="ai_sh">${t("ai_share")}</label><small id="ai_shs"></small><small>${t("ai_share_sub")}</small></div>
      <small>${t("ai_data")}</small><button class="faded" id="ai_rep" hidden>${t("ai_report")}</button></div>`, `<button id="back">${t("back")}</button>`);
    $("back").onclick = showHome;
    const rb = robot(); $("rbox").append(rb); typeInto(rb, t("ai_hi"));
    let chat = [], last = "", busy = false, plus = false, lim = 1;
    const leftLine = n => { if (n <= 0) return t("ai_none"); return (plus ? t("ai_left") : t("ai_left_free")).replace("{n}", n).replace("{l}", lim).replace("{p}", 4); };
    const upd = s => { if (!s) return; plus = !!s.plus; lim = s.limit; $("ai_left").textContent = leftLine(s.left);
      $("ai_sh").checked = !!s.mine; $("ai_shs").textContent = s.mine && s.partner ? t("ai_share_both") : s.mine ? t("ai_share_wait") : ""; };
    const KEY = "duvy_ai_share", cached = () => { try { return localStorage.getItem(KEY) === "1"; } catch (x) { return false; } };
    const keep = v => { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (x) {} };
    $("ai_sh").checked = cached(); $("ai_sh").disabled = true;
    const load = async n => { try { const s = await rpc("ai_state"); keep(!!s.mine); upd(s); $("ai_sh").disabled = false; } catch (x) { if (n < 4) setTimeout(() => load(n + 1), 1500 * (n + 1)); else $("ai_sh").disabled = false; } };
    load(0);
    $("ai_sh").onchange = async e => { const want = e.target.checked; e.target.disabled = true;
      try { await rpc("ai_set_share", {p_on: want}); keep(want); } catch (x) { e.target.checked = !want; e.target.disabled = false; return; }
      try { upd(await rpc("ai_state")); } catch (x) { $("ai_shs").textContent = want ? t("ai_share_wait") : ""; }
      e.target.disabled = false; };
    const go = async text => {
      if (busy) return; busy = true; typeInto(rb, t("ai_think"));
      try {
        const r = await ask({text, chat, tz: -new Date().getTimezoneOffset(), hour: new Date().getHours()});
        last = r.text; chat.push({r:"user", t:text}, {r:"ai", t:r.text}); typeInto(rb, r.text);
        $("ai_rep").hidden = false; if (typeof r.left === "number") $("ai_left").textContent = leftLine(r.left);
      } catch(e){ typeInto(rb, t("ai_err")); }
      busy = false;
    };
    $("ai_go").onclick = () => { const v = $("ai_in").value.trim(); if (!v) return; $("ai_in").value = ""; go(v); };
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
