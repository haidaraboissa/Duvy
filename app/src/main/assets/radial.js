/* Chat: long-press radial arc menu + double-tap reply + readability fixes. */
(() => {
  const css = document.createElement("style");
  css.textContent = `
  #rad{position:fixed;inset:0;z-index:9000;background:#0000004d;touch-action:none;-webkit-user-select:none;user-select:none}
  #rad .it{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--card-bg,#fff);color:var(--ink,#222);box-shadow:0 4px 14px #0005;font-size:21px;transition:transform .12s;animation:radIn .18s ease-out both}
  #rad .it.act{font-size:20px;width:42px;height:42px;margin:-21px 0 0 -21px}
  #rad .it.on{transform:scale(1.35);z-index:2;box-shadow:0 6px 18px #0007}
  #rad .it img.emo{width:36px;height:36px}
  #rad .it.inner{width:50px;height:50px;margin:-25px 0 0 -25px;background:#ffffffee}
  #rad .lbl{position:absolute;left:50%;transform:translateX(-50%);top:14px;background:#000a;color:#fff;padding:4px 12px;border-radius:14px;font-size:13px;white-space:nowrap;pointer-events:none}
  #rad .dot{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #fff5}
  #rad .ask{position:absolute;display:flex;gap:6px;background:var(--card-bg,#fff);padding:6px 8px;border-radius:20px;box-shadow:0 4px 14px #0006;align-items:center;font-size:13px;color:var(--ink,#222)}
  #rad .ask button{min-width:40px;min-height:34px;padding:0 8px;font-size:18px;border-radius:16px}
  @keyframes radIn{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
  .msg .content,.msg img{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
  .msg.radpick{outline:2px solid var(--accent,#c36);position:relative;z-index:1}
  /* readability */
  html[data-theme][data-tone] .msg.me{background:linear-gradient(#00000038,#00000038),var(--mine-bg)}
  html[data-theme=glass][data-tone] .msg.me{background:linear-gradient(#1d12608c,#1d12608c),var(--mine-bg)}
  html:not([data-dark])[data-theme=glass][data-tone] .msg:not(.me){background:linear-gradient(#ffffff59,#ffffff59),var(--their-bg)}
  html[data-theme=neu][data-tone] .msg.me{background:var(--mine-bg);color:#1c4f94}
  html[data-dark][data-theme=neu] .msg.me{background:#2e2a4a;color:#a9cbff}
  html[data-dark][data-theme] .msg.me .time,html[data-theme] .msg.me .time{opacity:.85}
  body.inchat #bgimg{opacity:.3}
  html[data-dark] body.inchat #bgimg{opacity:.18}
  `;
  document.head.append(css);
  const app = document.getElementById("app");
  if (app) new MutationObserver(() => document.body.classList.toggle("inchat", app.classList.contains("chat"))).observe(app, {attributes:true, attributeFilter:["class"]});

  const open = window.showChat;
  window.showChat = function(){
    open.apply(this, arguments);
    const list = $("list"); if (!list || !window.__chat) return;
    const C = window.__chat, X = window.__rx;
    let menu = null;
    const close = () => { if (menu){ menu.root.remove(); menu.box && menu.box.classList.remove("radpick"); menu = null; } };
    const boxOfEvt = t => { const b = t.closest && t.closest(".msg"); return b && list.contains(b) && b.dataset.id ? b : null; };
    const items = (m) => {
      const mine = m.sender === session.uid, text = m.kind === "text" && !MAP.test(m.body) && !HEARD.test(m.body);
      const a = [];
      a.push({k:"mem", ic:"💾", lb:t("mem_add"), ask:true});
      a.push({k:"me", ic:"🙈", lb:t("del_me"), ask:true});
      if (mine) a.push({k:"all", ic:"🗑️", lb:t("del_all"), ask:true});
      return a;
    };
    function openMenu(box, x, y){
      close();
      const id = Number(box.dataset.id), m = C.known.get(id); if (!m || m.deleted) return;
      if (navigator.vibrate) try { navigator.vibrate(18); } catch(e){}
      const root = el("div"); root.id = "rad"; const W = innerWidth, H = innerHeight;
      const dot = el("div", "dot"); root.append(dot);
      const lbl = el("div", "lbl"); lbl.hidden = true; root.append(lbl);
      const up = y > 230, base = up ? -90 : 90;
      let cb = base; if (x < 120) cb = up ? -50 : 50; else if (x > W - 120) cb = up ? -130 : 130;
      const defs = [];
      X.EMO.forEach((e, i, arr) => defs.push({ring:1, r:84, ang:cb + (i - (arr.length-1)/2) * 36, e, k:"rx"}));
      const acts = items(m);
      acts.forEach((o, i, arr) => defs.push({ring:2, r:148, ang:cb + (i - (arr.length-1)/2) * 34, ...o}));
      let pts = defs.map(d => ({...d, x: x + d.r * Math.cos(d.ang*Math.PI/180), y: y + d.r * Math.sin(d.ang*Math.PI/180)}));
      let dx = 0, dy = 0;
      for (const p of pts){ dx = Math.max(dx, 30 - p.x, 0) - Math.max(0, p.x - (W - 30)); dy = Math.max(dy, 70 - p.y, 0) - Math.max(0, p.y - (H - 30)); }
      // shift everything (including the anchor) so all items stay on screen
      const ax = x + dx, ay = y + dy;
      dot.style.left = ax + "px"; dot.style.top = ay + "px";
      pts.forEach(p => { p.x += dx; p.y += dy; });
      pts.forEach((p, i) => {
        const n = el("div", "it " + (p.ring === 1 ? "inner" : "act"));
        n.style.left = p.x + "px"; n.style.top = p.y + "px"; n.style.animationDelay = (i * 18) + "ms";
        if (p.k === "rx") n.append(X.pic(p.e)); else n.textContent = p.ic;
        p.el = n; root.append(n);
      });
      document.body.append(root); box.classList.add("radpick");
      menu = {root, box, pts, lbl, id, m, dot, ax, ay};
    }
    const hit = (x, y) => { let best = null, bd = 34; for (const p of menu.pts){ const d = Math.hypot(p.x - x, p.y - y); if (d < bd){ bd = d; best = p; } } return best; };
    const hl = p => { menu.pts.forEach(q => q.el.classList.toggle("on", q === p)); menu.lbl.hidden = !(p && p.lb); if (p && p.lb) menu.lbl.textContent = p.lb; };
    function choose(p){
      if (!p) return;
      const id = menu.id, m = menu.m;
      if (p.k === "rx"){ close(); window.__rxSend(id, p.e); return; }
      if (p.k === "edit"){ close(); C.edit(m); return; }
      if (p.k === "more"){ close(); C.toggle(id); return; }
      // confirm inline beside the menu anchor
      const kind = p.k, root = menu.root;
      root.querySelectorAll(".it,.lbl").forEach(n => n.style.display = "none");
      const ask = el("div", "ask"); ask.append(el("span", "", p.lb + "؟ "));
      const ok = el("button", "", "✓"), no = el("button", "alt", "✕");
      ask.append(ok, no); root.append(ask);
      ask.style.left = Math.min(Math.max(8, menu.ax - 90), innerWidth - 190) + "px"; ask.style.top = Math.min(Math.max(60, menu.ay - 20), innerHeight - 70) + "px";
      ask.onpointerdown = e => e.stopPropagation(); ask.ontouchstart = e => e.stopPropagation();
      no.onclick = e => { e.stopPropagation(); close(); };
      ok.onclick = e => { e.stopPropagation(); close(); C.clear(); C.toggle(id);
        if (kind === "mem") C.mem(); else C.erase(kind === "all"); };
    }
    // ---- gesture: long-press (touch + mouse) ----
    let timer = null, sx = 0, sy = 0, down = null, dragging = false, swallow = 0;
    const cancel = () => { clearTimeout(timer); timer = null; };
    list.addEventListener("touchstart", e => {
      if (e.touches.length !== 1 || C.picked.size) return;
      const b = boxOfEvt(e.target); if (!b) return;
      const tc = e.touches[0]; sx = tc.clientX; sy = tc.clientY; down = b; dragging = false;
      cancel(); timer = setTimeout(() => { timer = null; dragging = true; openMenu(b, sx, sy); if (menu) swallow = Date.now(); }, 380);
    }, {passive:true});
    list.addEventListener("touchmove", e => {
      const tc = e.touches[0];
      if (timer && Math.hypot(tc.clientX - sx, tc.clientY - sy) > 10) cancel();
    }, {passive:true});
    document.addEventListener("touchmove", e => { if (menu && dragging){ e.preventDefault(); const tc = e.touches[0]; hl(hit(tc.clientX, tc.clientY)); } }, {passive:false});
    const end = e => {
      cancel();
      if (menu && dragging){
        dragging = false; const tc = e.changedTouches && e.changedTouches[0];
        const p = tc ? hit(tc.clientX, tc.clientY) : null;
        e.preventDefault && e.cancelable && e.preventDefault();
        if (p) choose(p); else hl(null);
      }
    };
    document.addEventListener("touchend", end, {passive:false});
    document.addEventListener("touchcancel", () => { cancel(); });
    // suppress native context menu / old single-select toggle; use ours
    list.addEventListener("contextmenu", e => {
      const b = boxOfEvt(e.target); if (!b) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (C.picked.size){ C.toggle(Number(b.dataset.id)); return; }
      if (!menu) openMenu(b, e.clientX, e.clientY);
    }, true);
    // tap on the overlay: choose item under finger or close
    document.addEventListener("click", e => {
      if (!menu) return;
      if (Date.now() - swallow < 450){ e.stopPropagation(); e.preventDefault(); return; }
      const r = e.target.closest && e.target.closest("#rad"); if (!r) return;
      if (e.target.closest(".ask")) return;
      const p = hit(e.clientX, e.clientY);
      e.stopPropagation(); e.preventDefault();
      if (p) choose(p); else close();
    }, true);
    document.addEventListener("mousemove", e => { if (menu && e.buttons === 0) hl(hit(e.clientX, e.clientY)); });
    // ---- double-tap = reply ----
    let lastTap = 0, lastBox = null, lx = 0, ly = 0;
    list.addEventListener("touchend", e => {
      if (menu || C.picked.size) return;
      const b = boxOfEvt(e.target); if (!b) return;
      if (e.target.closest("a,audio,video,button,input")) return;
      const tc = e.changedTouches[0], now = Date.now();
      if (b === lastBox && now - lastTap < 320 && Math.hypot(tc.clientX - lx, tc.clientY - ly) < 40){
        const m = C.known.get(Number(b.dataset.id)); lastTap = 0; lastBox = null;
        if (m && !m.deleted) dbl(m);
      } else { lastTap = now; lastBox = b; lx = tc.clientX; ly = tc.clientY; }
    }, {passive:true});
    list.addEventListener("dblclick", e => {
      const b = boxOfEvt(e.target); if (!b || C.picked.size) return;
      const m = C.known.get(Number(b.dataset.id)); if (m && !m.deleted) dbl(m);
    });
    function dbl(m){ if (m.sender === session.uid && m.kind === "text" && !MAP.test(m.body) && !HEARD.test(m.body)) C.edit(m); }
    // ---- swipe right = reply ----
    let wx = 0, wy = 0, wb = null, wmode = 0;
    list.addEventListener("touchstart", e => { if (e.touches.length !== 1 || C.picked.size) { wb = null; return; } wb = boxOfEvt(e.target); wx = e.touches[0].clientX; wy = e.touches[0].clientY; wmode = 0; }, {passive:true});
    list.addEventListener("touchmove", e => {
      if (!wb || menu) return;
      const dx = e.touches[0].clientX - wx, dy = e.touches[0].clientY - wy;
      if (!wmode && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.6 && dx > 0) wmode = 1;
      if (wmode === 1){ cancel(); wb.style.transition = "none"; wb.style.transform = "translateX(" + Math.min(dx, 90) * .8 + "px)"; }
    }, {passive:true});
    const wend = e => {
      if (!wb) return; const b = wb; wb = null;
      if (wmode === 1){
        const dx = (e.changedTouches ? e.changedTouches[0].clientX : wx) - wx;
        b.style.transition = "transform .2s"; b.style.transform = "";
        setTimeout(() => { b.style.transition = ""; }, 250);
        if (dx > 70){ const m = C.known.get(Number(b.dataset.id)); if (m && !m.deleted){ if (navigator.vibrate) try { navigator.vibrate(12); } catch(x){} C.reply(m); } }
      }
      wmode = 0;
    };
    list.addEventListener("touchend", wend, {passive:true}); list.addEventListener("touchcancel", wend, {passive:true});
  };
})();
