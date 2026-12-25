/* nav.js (0.74+): back/exit handling, chat polish (ticks, media viewer, header), settings swipe-back,
   pet approval card, widget note, letter date layout. Loaded last. */
(() => {
  Object.assign(T.ar, {
    exit_q:"تطلع من التطبيق؟", tk_save:"حفظ على الجهاز", tk_saved:"انحفظت ✓", tk_fail:"ما انحفظت",
    bg_def:"الافتراضية",
    w_t:"ودجت الشاشة الرئيسية", w_d:"بتقدر تحط ودجت Duvy على شاشة جوالك بدون ما تفوت على إعدادات الموبايل: اضغط مطوّلاً على مكان فاضي بالشاشة الرئيسية، اختار «ودجت»، دوّر على Duvy، واسحبه لمكانه. الودجت ميزة من Duvy+.",
    pp_from:"{n} بدو يختار {k} اسمه «{p}». بتوافق؟", pp_wait:"بانتظار موافقة شريكك على {k} «{p}»", pp_yes:"موافق ✓", pp_no:"لا", pp_cancel:"سحب الطلب",
    sw_hint:"اسحب لليمين للرد"
  });
  Object.assign(T.en, {
    exit_q:"Exit the app?", tk_save:"Save to device", tk_saved:"Saved ✓", tk_fail:"Could not save",
    bg_def:"Default",
    w_t:"Home-screen widget", w_d:"You can add the Duvy widget to your phone's home screen without opening phone settings: long-press an empty spot on the home screen, choose “Widgets”, find Duvy and drag it into place. The widget is a Duvy+ perk.",
    pp_from:"{n} wants to pick {k} named “{p}”. Do you agree?", pp_wait:"Waiting for your partner to approve {k} “{p}”", pp_yes:"Agree ✓", pp_no:"No", pp_cancel:"Withdraw",
    sw_hint:"Swipe right to reply"
  });
  const $ = id => document.getElementById(id);
  const css = document.createElement("style");
  css.textContent = `
  html[data-theme] #app header.talk, html #app header.talk{background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;border:0!important}
  body.inchat #bgimg{opacity:.12!important}html[data-dark] body.inchat #bgimg{opacity:.07!important}
  .tk{margin-inline-start:5px;font-size:12px;letter-spacing:-3px;opacity:.8}.tk.t2{color:#4fc3ff;opacity:1;font-weight:900}
  .msg .vwrap{position:relative;display:block;min-height:130px;background:#000;border-radius:10px;overflow:hidden}
  .msg .vwrap video{width:100%;max-height:260px;object-fit:contain;display:block;background:#000}
  .msg .vwrap::after{content:"▶";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;color:#fff;text-shadow:0 2px 10px #000;pointer-events:none}
  .msg img.content{cursor:zoom-in}
  #mview{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}
  #mview .mt{position:absolute;top:0;left:0;right:0;display:flex;gap:10px;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 10px;z-index:2}
  #mview .mt button{width:auto;flex:none;padding:10px 18px;border-radius:22px;border:0;background:#ffffff26;color:#fff;font-weight:700}
  #mview img,#mview video{max-width:100vw;max-height:100vh;object-fit:contain;transform-origin:center;touch-action:none;user-select:none}
  #b_bill{background:linear-gradient(135deg,#7c4dff,#ff4fa3)!important;color:#fff!important;border:0!important;box-shadow:0 4px 14px #7c4dff55!important;opacity:1!important;font-weight:800}
  #petprop{margin:10px 14px}#petprop .card{display:flex;flex-direction:column;gap:8px;text-align:center}
  .wnote{margin:10px 0}.wnote small{display:block;line-height:1.6;opacity:.85}
  .lt-day{flex-direction:column!important;align-items:stretch!important;gap:10px}
  .lt-day .dsk select{font-size:17px;padding:12px 6px}.lt-day input[type=time]{font-size:26px;padding:14px;text-align:center;font-weight:800;width:100%}
  `;
  document.head.append(css);

  // ---------- back button ----------
  const atHome = () => !!document.querySelector(".grid");
  const goHome = () => (typeof inFriends === "function" && inFriends() && typeof showFriends === "function") ? showFriends() : showHome();
  const prevBack = window.goBack;
  window.goBack = () => {
    const mv = $("mview"); if (mv){ mv.remove(); return true; }
    const rad = $("rad"); if (rad){ rad.remove(); return true; }
    const ask = $("askbox"); if (ask){ ask.remove(); return true; }
    const pop = document.getElementById("pop"); if (pop){ pop.remove(); return true; }
    if (prevBack && prevBack()) return true;
    if (typeof session !== "undefined" && session && !atHome() && typeof showHome === "function" && document.querySelector("header")){ goHome(); return true; }
    askBox(t("exit_q")).then(ok => { if (ok) nat({cmd:"exit"}); });
    return true;
  };

  // ---------- media viewer ----------
  function viewer(src, isVideo){
    const mv = document.createElement("div"); mv.id = "mview";
    const bar = document.createElement("div"); bar.className = "mt";
    const x = document.createElement("button"); x.textContent = "✕"; x.onclick = () => mv.remove();
    const sv = document.createElement("button"); sv.textContent = "💾 " + t("tk_save");
    bar.append(sv, x);
    const m = document.createElement(isVideo ? "video" : "img"); m.src = src;
    if (isVideo){ m.controls = true; m.autoplay = true; m.playsInline = true; }
    mv.append(bar, m); document.body.append(mv);
    sv.onclick = async () => {
      try {
        const b = await (await fetch(src)).blob();
        const ext = (b.type.split("/")[1] || (isVideo ? "mp4" : "jpg")).replace("jpeg", "jpg").split(";")[0].split("+")[0];
        await saveToPhone(b, "Duvy_" + Date.now() + "." + ext);
      } catch (e) { toast(t("tk_fail"), () => {}); }
    };
    if (isVideo) return;
    let sc = 1, tx = 0, ty = 0, d0 = 0, s0 = 1, px = 0, py = 0, lastTap = 0;
    const ap = () => { m.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; };
    const dist = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    mv.addEventListener("touchstart", e => {
      if (e.target.closest(".mt")) return;
      if (e.touches.length === 2){ d0 = dist(e); s0 = sc; }
      else if (e.touches.length === 1){
        px = e.touches[0].clientX; py = e.touches[0].clientY;
        const n = Date.now(); if (n - lastTap < 300){ sc = sc > 1 ? 1 : 2.5; if (sc === 1){ tx = 0; ty = 0; } ap(); } lastTap = n;
      }
    }, {passive:true});
    mv.addEventListener("touchmove", e => {
      if (e.target.closest(".mt")) return;
      if (e.touches.length === 2 && d0){ sc = Math.min(6, Math.max(1, s0 * dist(e) / d0)); if (sc === 1){ tx = 0; ty = 0; } ap(); }
      else if (e.touches.length === 1 && sc > 1){ const cx = e.touches[0].clientX, cy = e.touches[0].clientY; tx += cx - px; ty += cy - py; px = cx; py = cy; ap(); }
    }, {passive:true});
    mv.addEventListener("click", e => { if (e.target === mv && sc === 1) mv.remove(); });
    mv.addEventListener("wheel", e => { sc = Math.min(6, Math.max(1, sc - e.deltaY / 400)); if (sc === 1){ tx = 0; ty = 0; } ap(); }, {passive:true});
  }
  document.addEventListener("click", e => {
    const n = e.target; if (!n || !n.closest) return;
    const box = n.closest(".msg"); if (!box || !box.closest("#list")) return;
    if (window.__chat && window.__chat.picked.size) return;
    const img = n.closest("img.content"), vid = n.closest(".vwrap, video");
    if (img && img.src){ e.preventDefault(); e.stopPropagation(); viewer(img.src, false); }
    else if (vid){ const v = vid.tagName === "VIDEO" ? vid : vid.querySelector("video"); if (v && v.src){ e.preventDefault(); e.stopPropagation(); viewer(v.src, true); } }
  }, true);

  // ---------- chat ----------
  const openChat = window.showChat;
  window.showChat = function(){
    openChat.apply(this, arguments);
    const list = $("list"); if (!list) return;
    const bk = $("back"); if (bk) bk.remove();
    const tx = $("text"); if (tx) tx.onkeydown = null;
    let st = {read:0, delivered:0}, alive = true;
    const marks = () => {
      list.querySelectorAll(".msg.me[data-id]").forEach(b => {
        const tm = b.querySelector(".time"); if (!tm) return;
        let k = tm.querySelector(".tk"); if (!k){ k = document.createElement("span"); tm.append(k); }
        const id = Number(b.dataset.id), s = id <= st.read ? 2 : id <= st.delivered ? 1 : 0;
        const cls = "tk t" + s, txt = s ? "✓✓" : "✓";
        if (k.className !== cls) k.className = cls; if (k.textContent !== txt) k.textContent = txt;
      });
      list.querySelectorAll(".msg video:not([data-v])").forEach(v => {
        v.dataset.v = 1; v.controls = false; v.playsInline = true; v.preload = "metadata";
        const w = document.createElement("div"); w.className = "vwrap"; v.parentNode.insertBefore(w, v); w.append(v);
        const first = () => { try { if (v.currentTime < .05) v.currentTime = .1; } catch (e) {} };
        v.addEventListener("loadedmetadata", first); if (v.readyState >= 1) first();
      });
    };
    const poll = async () => {
      if (!list.isConnected){ alive = false; return; }
      if (document.hidden) return;
      try { const r = await rpc("chat_status"); if (r) st = r; } catch (e) {}
    };
    poll(); const a = setInterval(() => { if (!alive || !list.isConnected) return clearInterval(a); poll(); }, 3000);
    const b = setInterval(() => { if (!alive || !list.isConnected) return clearInterval(b); marks(); }, 700);
  };
  // the recipient's app tells the server messages reached the device
  setInterval(() => {
    try { if (document.hidden || typeof session === "undefined" || !session || typeof couple === "undefined" || !couple || !couple.id) return; rpc("mark_delivered").catch(() => {}); } catch (e) {}
  }, 6000);

  // ---------- settings: swipe left to go back, no back arrow, widget note ----------
  function settingsExtras(){
    const b = $("back"); if (b) b.remove();
    const page = document.querySelector(".page"); if (page && !$("wnote")){
      const c = document.createElement("div"); c.className = "card wnote"; c.id = "wnote";
      c.innerHTML = "<b></b><small></small>"; c.firstChild.textContent = "🧩 " + t("w_t"); c.lastChild.textContent = t("w_d");
      const out = $("out"); out ? out.before(c) : page.append(c);
    }
    if (!window.__swSet){
      window.__swSet = true;
      let sx = 0, sy = 0, on = false;
      const app = $("app") || document.body;
      app.addEventListener("touchstart", e => { on = e.touches.length === 1; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
      app.addEventListener("touchend", e => { if (!on) return; on = false; const c = e.changedTouches[0]; if (c.clientX - sx < -90 && Math.abs(c.clientY - sy) < 70 && $("wnote")) goHome(); }, {passive:true});
    }
  }
  for (const name of ["showSettings", "showFriendSettings"]){
    const open = window[name]; if (!open) continue;
    window[name] = function(){ open.apply(this, arguments); settingsExtras(); };
  }

  // ---------- pet: partner approval ----------
  const openPet = window.showPet;
  if (openPet) window.showPet = function(){
    openPet.apply(this, arguments);
    const page = $("pet"); if (!page) return;
    let had = false;
    const kn = k => { try { return t("pk_" + k); } catch (e) { return k; } };
    const fill = (s, v) => String(s).replace("{n}", v.n || "").replace("{k}", kn(v.k)).replace("{p}", v.p);
    const draw = async () => {
      if (!page.isConnected) return;
      let s = null; try { s = await rpc("pet_prop_state"); } catch (e) { return; }
      let box = $("petprop");
      if (!s){ if (box) box.remove(); page.hidden = false; if (had){ had = false; window.showPet(); } return; }
      had = true;
      if (!box){ box = document.createElement("div"); box.id = "petprop"; page.parentNode.insertBefore(box, page); }
      const card = document.createElement("div"); card.className = "card";
      const msg = document.createElement("div"); const row = document.createElement("div"); row.className = "row";
      if (s.mine){
        msg.textContent = fill(t("pp_wait"), {k:s.kind, p:s.name});
        const c = document.createElement("button"); c.className = "alt"; c.textContent = t("pp_cancel");
        c.onclick = async () => { try { await rpc("pet_prop_answer", {p_ok:false}); } catch (e) {} draw(); };
        row.append(c);
      } else {
        msg.textContent = fill(t("pp_from"), {n:couple.partner_name, k:s.kind, p:s.name});
        const y = document.createElement("button"); y.textContent = t("pp_yes");
        const n = document.createElement("button"); n.className = "alt"; n.textContent = t("pp_no");
        y.onclick = async () => { try { await rpc("pet_prop_answer", {p_ok:true}); } catch (e) {} draw(); };
        n.onclick = async () => { try { await rpc("pet_prop_answer", {p_ok:false}); } catch (e) {} draw(); };
        row.append(y, n);
      }
      card.append(msg, row); box.replaceChildren(card);
      page.hidden = !(window.__petKind);
    };
    draw(); const iv = setInterval(() => { if (!page.isConnected) return clearInterval(iv); draw(); }, 4000);
  };

  // ---------- future letters: clearer date + bigger time ----------
  const openLet = window.showLetters;
  if (openLet) window.showLetters = function(){
    openLet.apply(this, arguments);
    const d = $("l_day"); if (d && d.closest(".line")) d.closest(".line").classList.add("lt-day");
  };
})();

// ===== شريط العدادات: حلقة دائمة بلا قفزة =====
{
  let raf = 0;
  const open = window.showHome;
  window.showHome = function(){
    open.apply(this, arguments);
    cancelAnimationFrame(raf);
    const tr = document.getElementById("trk2"); if (!tr) return;
    tr.style.animation = "none";
    let x = null, last = 0;
    const step = ts => {
      if (!document.body.contains(tr)) return;
      const kids = tr.children, half = kids.length >> 1;
      const period = half && kids[half] ? Math.abs(kids[half].offsetLeft - kids[0].offsetLeft) : 0;
      if (period > 10){
        if (x === null || x < -period || x > 0) x = -period;
        x += (ts - last) * 0.03; if (x >= 0) x -= period;
        tr.style.transform = `translateX(${x}px)`;
      }
      last = ts; raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(ts => { last = ts; step(ts); });
  };
}

// ===== الإعدادات: صفحة واحدة بأيقونات، والروابط الصغيرة بالأسفل =====
{
  const ic = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    heart: ic('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    palette: ic('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.3 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="14.5" cy="7" r="1"/>'),
    globe: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z"/>'),
    puzzle: ic('<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4V4z"/>'),
    gem: ic('<path d="M6 4h12l4 5-10 11L2 9l4-5z"/><path d="M2 9h20M9 4l3 5 3-5M12 20 9 9m3 11 3-11"/>'),
    out: ic('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'),
    unlink: ic('<path d="M9 15 6.500 17.500a3.500 3.500 0 0 1-5-5L4 10M15 9l2.500-2.500a3.500 3.500 0 0 1 5 5L20 14M3 3l18 18"/>'),
    trash: ic('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    gear: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100"/>'),
    bot: ic('<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16.500h6"/>'),
    smile: ic('<circle cx="12" cy="12" r="9"/><path d="M8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>'),
    shield: ic('<path d="M12 3 5 6v6c0 4.500 3 7.500 7 9 4-1.500 7-4.500 7-9V6l-7-3z"/>'),
    bell: ic('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2zM10 21h4"/>'),
    star: ic('<path d="m12 3 2.800 5.700 6.200.9-4.500 4.400 1.100 6.200L12 17.200 6.400 20.200l1.100-6.200L3 9.600l6.200-.9L12 3z"/>'),
    img: ic('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.500"/><path d="m21 16-5-5-8 8"/>')
  };
  const KEYS = [[/ارتباط|relationship|together/i,"heart"],[/مظهر|style|theme/i,"palette"],[/لغة|language/i,"globe"],[/ودجت|widget/i,"puzzle"],[/مساعد|assistant|ذكاء|\bAI\b/i,"bot"],[/مزاج|mood/i,"smile"],[/خلفية|background/i,"img"],[/خصوصية|privacy|صحة|health|دورة|cycle/i,"shield"],[/تنبيه|إشعار|notif/i,"bell"]];
  const pickIcon = txt => { for (const [re, k] of KEYS) if (re.test(txt)) return k; return "gear"; };
  const css = document.createElement("style");
  css.textContent = `
.page .card.sc>b:first-child,.page .card.sc>h3:first-child{display:flex;align-items:center;gap:10px}
.sico{display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;border-radius:12px;background:var(--soft-bg,#0001);color:var(--accent)}
.srow{display:flex!important;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:start;font-weight:700;font-size:15px;margin:0 0 8px!important;padding:11px 14px!important;border-radius:16px!important;background:var(--card-bg)!important;color:var(--ink)!important;border:var(--card-bd,0)!important;box-shadow:none!important;min-height:0}
.srow.dng .sico{color:#e5484d}.srow.dng{color:#e5484d!important}
.srow.plus{background:var(--btn-bg)!important;color:var(--btn-fg)!important}.srow.plus .sico{background:#ffffff33;color:inherit}
.sgh{font-size:12px;font-weight:700;opacity:.65;margin:14px 6px 6px}
.sfoot{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;margin:18px 0 8px;font-size:12px;color:var(--faded,#888)}
.sfoot a{color:inherit;text-decoration:underline;cursor:pointer;padding:4px 2px}
`;
  document.head.append(css);
  const unemoji = n => { for (const c of n.childNodes) if (c.nodeType === 3){ c.textContent = c.textContent.replace(/^[^\p{L}\p{N}]+/u, ""); break; } };
  const tidy = () => {
    const page = document.querySelector(".page"); if (!page) return;
    const out = document.getElementById("out"); if (!out) return;
    page.querySelectorAll(":scope > .card, :scope > div > .card").forEach(c => {
      if (c.classList.contains("sc")) return;
      const h = c.querySelector(":scope > b, :scope > h3"); if (!h) return;
      c.classList.add("sc"); const s = document.createElement("span"); s.className = "sico"; s.innerHTML = I[pickIcon(h.textContent)]; h.prepend(s); unemoji(h);
    });
    let gh = page.querySelector(".sgh");
    if (!gh){ gh = document.createElement("div"); gh.className = "sgh"; gh.textContent = (typeof lang !== "undefined" && lang === "en") ? "Account" : "الحساب"; out.before(gh); }
    const row = (id, icon, cls, first) => { const btn = document.getElementById(id); if (!btn || btn.classList.contains("srow")) return; btn.className = "srow " + (cls||""); const s = document.createElement("span"); s.className = "sico"; s.innerHTML = I[icon]; btn.prepend(s); unemoji(btn); if (first) gh.after(btn); };
    row("b_bill", "gem", "plus", true); row("out", "out"); row("unpair", "unlink", "dng"); row("b_del", "trash", "dng");
    const unp = document.getElementById("unpair"), del = document.getElementById("b_del");
    if (unp) out.after(unp); if (del && unp) unp.after(del);
    let foot = page.querySelector(".sfoot"); if (!foot){ foot = document.createElement("div"); foot.className = "sfoot"; }
    ["b_pp", "b_ct", "b_rate"].forEach(id => { const b = document.getElementById(id); if (!b || b.dataset.f) return; b.dataset.f = "1"; const a = document.createElement("a"); a.textContent = b.textContent.replace(/^[^\p{L}\p{N}]+/u, "").trim(); a.onclick = () => b.click(); b.style.display = "none"; foot.append(a); });
    page.append(foot);
  };
  for (const name of ["showSettings", "showFriendSettings"]){
    const open = window[name]; if (!open) continue;
    window[name] = function(){ open.apply(this, arguments); tidy(); setTimeout(tidy, 400); setTimeout(tidy, 1500); };
  }
}
