/* Voice-message player: play/pause, draggable wave bar (seek back and forward), time, speed 1x/1.5x/2x.
   Replaces the browser's default <audio controls> bar everywhere in the app. */
(function(){
  const css = document.createElement("style");
  css.textContent = ".vp{display:flex;align-items:center;gap:8px;direction:ltr;background:rgba(255,255,255,.92);color:#333;border-radius:26px;padding:6px 10px 6px 6px;min-width:210px;max-width:100%;box-sizing:border-box}" +
    ".vp .pb{flex:none;width:38px;height:38px;border-radius:50%;border:0;padding:0;margin:0;background:var(--accent,#8e44ad);color:#fff;font-size:16px;line-height:38px;box-shadow:none}" +
    ".vp .wv{flex:1;min-width:0;height:34px;display:flex;align-items:center;gap:2px;touch-action:none;cursor:pointer;position:relative}" +
    ".vp .wv i{flex:1;min-width:2px;border-radius:2px;background:#bdb3c4;display:block}" +
    ".vp .wv i.on{background:var(--accent,#8e44ad)}" +
    ".vp .tm{flex:none;font-size:12px;min-width:34px;text-align:center;font-variant-numeric:tabular-nums}" +
    ".vp .sp{flex:none;font-size:11px;font-weight:700;border:0;border-radius:12px;padding:4px 7px;margin:0;background:#ece6f1;color:#444;box-shadow:none;min-width:34px}";
  document.head.appendChild(css);
  const fmt = s => { s = Math.max(0, Math.floor(isFinite(s) ? s : 0)); return Math.floor(s/60) + ":" + String(s%60).padStart(2,"0"); };
  let current = null;
  function skin(a){
    if (a.__vp || !a.controls) return; a.__vp = true;
    a.controls = false; a.style.display = "none"; a.preload = "metadata";
    const w = document.createElement("div"); w.className = "vp";
    const pb = document.createElement("button"); pb.className = "pb"; pb.type = "button"; pb.textContent = "▶";
    const wv = document.createElement("div"); wv.className = "wv";
    const N = 30, bars = [];
    let seed = 7; for (const ch of (a.id || String(Math.random()))) seed = (seed*31 + ch.charCodeAt(0)) % 9973;
    for (let i = 0; i < N; i++){ seed = (seed*9301 + 49297) % 233280; const h = 20 + Math.round((seed/233280)*80); const b = document.createElement("i"); b.style.height = h + "%"; bars.push(b); wv.append(b); }
    const tm = document.createElement("span"); tm.className = "tm"; tm.textContent = "0:00";
    const sp = document.createElement("button"); sp.className = "sp"; sp.type = "button"; sp.textContent = "1x";
    w.append(pb, wv, tm, sp); a.before(w);
    const dur = () => (isFinite(a.duration) && a.duration > 0) ? a.duration : 0;
    const paint = () => {
      const d = dur(), p = d ? a.currentTime/d : 0;
      bars.forEach((b,i)=> b.classList.toggle("on", i < Math.round(p*N)));
      tm.textContent = fmt(a.paused && a.currentTime === 0 ? d : (dur() && !a.paused ? a.currentTime : a.currentTime || d));
    };
    // webm voice notes from MediaRecorder often report Infinity: force the real length once
    a.addEventListener("loadedmetadata", ()=>{
      if (a.duration === Infinity){ const f = ()=>{ a.removeEventListener("timeupdate", f); a.currentTime = 0; paint(); }; a.addEventListener("timeupdate", f); a.currentTime = 1e101; }
      else paint();
    });
    a.addEventListener("durationchange", paint);
    a.addEventListener("timeupdate", paint);
    a.addEventListener("play", ()=>{ pb.textContent = "⏸"; if (current && current !== a) current.pause(); current = a; });
    a.addEventListener("pause", ()=>{ pb.textContent = "▶"; paint(); });
    a.addEventListener("ended", ()=>{ pb.textContent = "▶"; a.currentTime = 0; paint(); });
    pb.onclick = ()=>{ if (a.paused) a.play().catch(()=>{}); else a.pause(); };
    sp.onclick = ()=>{ const r = a.playbackRate >= 2 ? 1 : a.playbackRate >= 1.5 ? 2 : 1.5; a.playbackRate = r; sp.textContent = (r === 1.5 ? "1.5" : r) + "x"; };
    const seek = e => { const rc = wv.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - rc.left)/rc.width)); if (dur()) { a.currentTime = p*dur(); paint(); } };
    let drag = false;
    wv.onpointerdown = e => { drag = true; try { wv.setPointerCapture(e.pointerId); } catch(_){} seek(e); };
    wv.onpointermove = e => { if (drag) seek(e); };
    wv.onpointerup = wv.onpointercancel = () => { drag = false; };
    paint();
  }
  const scan = root => { if (!root.querySelectorAll) return; if (root.tagName === "AUDIO") skin(root); root.querySelectorAll("audio[controls]").forEach(skin); };
  new MutationObserver(ms => ms.forEach(m => { if (m.type === "attributes") { if (m.target.tagName === "AUDIO") skin(m.target); } else m.addedNodes.forEach(scan); })).observe(document.documentElement, {childList:true, subtree:true, attributes:true, attributeFilter:["controls"]});
  scan(document);
})();
