// 0.33: فقاعات غيمة بحدود واضحة (مثل «سحابة» في وورد) + صورة خلفية اختيارية
Object.assign(T.ar, {yt_open:"افتح في يوتيوب", fr_pc:"محادثة خاصة", bg_t:"خلفية التطبيق", bg_pick:"🖼️ اختر صورة", bg_clear:"إزالة الخلفية", bg_op:"وضوح الصورة", bg_fail:"ما قدرت أحفظ الصورة"});
Object.assign(T.en, {yt_open:"Open in YouTube", fr_pc:"Private chat", bg_t:"App background", bg_pick:"🖼️ Choose a picture", bg_clear:"Remove background", bg_op:"Picture strength", bg_fail:"Couldn't save the picture"});

// ---------- الغيمة ----------
(()=>{
  const st = document.createElement("style");
  st.textContent = `
html .msg.cldb,html[data-theme] .msg.cldb{padding:18px 28px 32px !important;margin:10px 6px 2px !important;border-radius:0 !important;clip-path:var(--cp) !important;filter:none !important}
html .msg.cldb::before{display:none !important}
html .msg.cldb::after{content:"" !important;display:block !important;position:absolute !important;inset:0 !important;width:auto !important;height:auto !important;border-radius:0 !important;background:var(--cs) 0 0/100% 100% no-repeat !important;z-index:2 !important;pointer-events:none}
#bgimg{position:fixed;inset:0;z-index:0;background:center/cover no-repeat;pointer-events:none}
#app{position:relative;z-index:1}
html #app header.talk{align-items:center}
html #app header>span{display:inline-flex;align-items:center;gap:6px}
footer textarea#text{flex:1;min-width:0;min-height:46px;height:46px;max-height:120px;resize:none;padding:11px 16px;line-height:1.45;overflow-y:auto;border-radius:22px;font-size:16px;font-family:inherit;box-sizing:border-box}
.msg .content{white-space:pre-wrap;overflow-wrap:anywhere}
.msg a{color:inherit !important;text-decoration:underline;font-weight:700}
.wave i{animation:none !important;height:12px}
.wave i:nth-child(2){height:22px}.wave i:nth-child(3){height:28px}.wave i:nth-child(4){height:18px}.wave i:nth-child(5){height:10px}
#mic.rec .wave i{animation:wv 1s ease-in-out infinite !important}
#mic.rec{border-color:#e5484d !important}
.fr-editbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;font-size:13px;background:#fff7e0;border-top:1px solid #ecd9a0}
.fr-editbar span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#player .ph{height:16px;cursor:ns-resize;touch-action:none;display:flex;align-items:center;justify-content:center}
#player .ph::before{content:"";width:46px;height:5px;border-radius:3px;background:#0003}
#player iframe{height:var(--ph,200px) !important}
#player .yterr{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:13px;margin-top:6px}`;
  document.head.append(st);
  const D = 8, TAIL = 16, LINE = "rgba(122,14,46,.55)";
  const circle = (cx, cy, r) => `M${cx - r},${cy}a${r},${r} 0 1 0 ${2*r},0a${r},${r} 0 1 0 ${-2*r},0Z`;
  function shape(m){
    const w = m.offsetWidth, h = m.offsetHeight;
    if (w < 60 || h < 40) return;
    const bh = h - TAIL, x0 = D, x1 = w - D, y0 = D, y1 = bh - D;
    const nx = Math.max(2, Math.round((x1 - x0) / 26)), ny = Math.max(1, Math.round((y1 - y0) / 26));
    const sx = (x1 - x0) / nx, sy = (y1 - y0) / ny;
    let p = `M${x0},${y0}`;
    for (let i = 1; i <= nx; i++) p += `A${sx/2},${D} 0 0 1 ${x0 + sx*i},${y0}`;
    for (let i = 1; i <= ny; i++) p += `A${D},${sy/2} 0 0 1 ${x1},${y0 + sy*i}`;
    for (let i = 1; i <= nx; i++) p += `A${sx/2},${D} 0 0 1 ${x1 - sx*i},${y1}`;
    for (let i = 1; i <= ny; i++) p += `A${D},${sy/2} 0 0 1 ${x0},${y1 - sy*i}`;
    p += "Z";
    // ذيل الغيمة: دائرتان صغيرتان نحو صاحب الرسالة
    const rtl = getComputedStyle(document.documentElement).direction === "rtl";
    const mineSide = rtl ? "r" : "l", side = m.classList.contains("me") ? mineSide : (mineSide === "l" ? "r" : "l");
    const off = Math.min(44, w * .22), tx = side === "l" ? off : w - off, dir = side === "l" ? -1 : 1;
    p += circle(tx, bh + 6, 5) + circle(tx + dir * 9, h - 3.5, 3);
    m.style.setProperty("--cp", `path("${p}")`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${p}" fill="none" stroke="${LINE}" stroke-width="4"/></svg>`;
    m.style.setProperty("--cs", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(es => es.forEach(e => shape(e.target))) : null;
  const take = n => {
    if (n.nodeType !== 1) return;
    const list = n.matches && n.matches(".msg") ? [n] : [];
    n.querySelectorAll && n.querySelectorAll(".msg").forEach(x => list.push(x));
    list.forEach(m => { if (m.classList.contains("cldb")) return; m.classList.add("cldb"); if (ro) ro.observe(m); shape(m); });
  };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(take))).observe(document.body, {childList:true, subtree:true});
  take(document.body);
})();

// ---------- صورة الخلفية ----------
function applyBg(){
  let src = null; try { src = localStorage.getItem("bgimg"); } catch(e){}
  let d = document.getElementById("bgimg");
  let off = false; try { off = localStorage.getItem("bgoff") === "1"; } catch(e){}
  if (!src && !off) src = "welcome.webp";   // default background
  if (!src){ if (d) d.remove(); return; }
  if (!d){ d = document.createElement("div"); d.id = "bgimg"; document.body.prepend(d); }
  let op = .25; try { op = Number(localStorage.getItem("bgop") || .25); } catch(e){}
  d.style.backgroundImage = `url("${src}")`; d.style.opacity = String(op);
}
function bgControls(){
  const title = el("b","",t("bg_t")), row = el("div","kinds");
  const pick = el("button","alt",t("bg_pick")), clear = el("button","alt",t("bg_clear")), file = el("input");
  file.type = "file"; file.accept = "image/*"; file.hidden = true;
  const range = el("input"); range.type = "range"; range.min = "5"; range.max = "80"; range.style.cssText = "width:100%;margin:6px 0 4px";
  try { range.value = String(Math.round(Number(localStorage.getItem("bgop") || .25) * 100)); } catch(e){ range.value = "25"; }
  const lab = el("div","",t("bg_op")); lab.style.cssText = "text-align:center;font-size:14px;opacity:.75;margin-top:10px";
  pick.onclick = ()=>file.click();
  file.onchange = ()=>{
    const f = file.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = ()=>{
      const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      try { localStorage.setItem("bgimg", c.toDataURL("image/jpeg", .8)); localStorage.removeItem("bgoff"); applyBg(); } catch(e){ toast(t("bg_fail"), ()=>{}); }
    };
    img.onerror = ()=>toast(t("bg_fail"), ()=>{});
    img.src = url; file.value = "";
  };
  range.oninput = ()=>{ try { localStorage.setItem("bgop", String(range.value / 100)); } catch(e){} applyBg(); };
  clear.onclick = ()=>{ try { localStorage.removeItem("bgimg"); localStorage.setItem("bgoff","1"); } catch(e){} applyBg(); };
  row.append(pick, clear);
  return [title, row, lab, range, file];
}
{ const base = styleCard; styleCard = function(){ const c = base(); c.append(...bgControls()); return c; }; }
applyBg();

// ---------- صندوق الكتابة: يكبر مع النص، ويخفي المرفق والتسجيل أثناء الكتابة ----------
setInterval(()=>{
  const x = document.getElementById("text"); if (!x || x.tagName !== "TEXTAREA") return;
  const typing = x.value.length > 0;
  for (const id of ["attach", "mic"]){ const b = document.getElementById(id); if (b && b.hidden !== typing) b.hidden = typing; }
  x.style.height = "auto"; x.style.height = Math.min(120, Math.max(46, x.scrollHeight)) + "px";
}, 150);
document.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && e.target && e.target.id === "text" && e.target.tagName === "TEXTAREA") e.preventDefault(); }, true);

// ---------- أصوات خفيفة: إرسال واستقبال داخل الدردشة ----------
let _ac = null;
function chatTone(kind){
  try {
    if (document.hidden) return;
    _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
    if (_ac.state === "suspended") _ac.resume();
    const notes = kind === "send" ? [[880, 0, .07]] : [[660, 0, .08], [990, .09, .1]];
    for (const [hz, at, len] of notes){
      const o = _ac.createOscillator(), g = _ac.createGain(), t0 = _ac.currentTime + at;
      o.type = "sine"; o.frequency.value = hz; g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(.08, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
      o.connect(g); g.connect(_ac.destination); o.start(t0); o.stop(t0 + len + .02);
    }
  } catch(e){}
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("#send");
  if (b) { const x = document.getElementById("text"); if (x && x.value.trim()) chatTone("send"); }
}, true);
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey && e.target && e.target.id === "text" && e.target.value.trim()) chatTone("send");
}, true);
{
  let t0 = 0, lastList = null;
  new MutationObserver(ms => {
    for (const m of ms){
      if (!m.target || m.target.id !== "list") continue;
      if (m.target !== lastList){ lastList = m.target; t0 = Date.now(); }
      if (Date.now() - t0 < 3000) continue;
      for (const n of m.addedNodes){
        if (n.nodeType === 1 && n.classList.contains("msg") && !n.classList.contains("me") && !n.classList.contains("pending")){ chatTone("recv"); return; }
      }
    }
  }).observe(document.body, {childList:true, subtree:true});
}

// ---------- الضغط على الإشعار يفتح المحادثة ----------
window.__checkOpen = ()=>{
  try {
    const v = native({cmd:"pendingopen"}); if (!v || typeof friendGroup === "undefined" || !friendGroup || !session) return;
    const [priv, from] = v.split("|");
    if (typeof showFriendChat === "function") showFriendChat(priv === "1" ? from : null);
  } catch(e){}
};
setInterval(()=>{ if (!document.hidden) window.__checkOpen(); }, 2000);

// ---------- مشغّل الفيديو: مقبض لتغيير الحجم، وبديل لفيديو لا يسمح بالتضمين ----------
{
  const saved = (()=>{ try { return Number(localStorage.getItem("ph")) || 200; } catch(e){ return 200; } })();
  document.documentElement.style.setProperty("--ph", saved + "px");
  window.addEventListener("message", ev => {
    if (!/youtube(-nocookie)?\.com$/.test(new URL(ev.origin).hostname)) return;
    let d; try { d = typeof ev.data === "string" ? JSON.parse(ev.data) : ev.data; } catch(e){ return; }
    if (d && d.event === "onError" || (d && d.event === "infoDelivery" && d.info && d.info.errorCode)){
      const pl = document.getElementById("player"), f = pl && pl.querySelector("iframe"); if (!f || pl.querySelector(".yterr")) return;
      const id = (f.src.match(/embed\/([A-Za-z0-9_-]{11})/) || [])[1]; if (!id) return;
      const row = document.createElement("div"); row.className = "yterr";
      const a = document.createElement("a"); a.href = "https://www.youtube.com/watch?v=" + id; a.target = "_blank"; a.rel = "noopener"; a.textContent = "▶ " + t("yt_open");
      row.append(a); pl.append(row);
    }
  });
  new MutationObserver(()=>{
    const pl = document.getElementById("player"); if (!pl) return;
    const f = pl.querySelector("iframe");
    if (f && !f.__tools){
      f.__tools = true;
      f.addEventListener("load", ()=>{ try { f.contentWindow.postMessage(JSON.stringify({event:"listening", id:1, channel:"widget"}), "*"); } catch(e){} });
      const h = document.createElement("div"); h.className = "ph"; f.after(h);
      let y0 = 0, h0 = 0;
      h.addEventListener("pointerdown", e => { y0 = e.clientY; h0 = parseInt(getComputedStyle(f).height, 10) || 200; h.setPointerCapture(e.pointerId); });
      h.addEventListener("pointermove", e => { if (!h.hasPointerCapture(e.pointerId)) return; const nh = Math.max(60, Math.min(420, h0 + e.clientY - y0)); document.documentElement.style.setProperty("--ph", nh + "px"); try { localStorage.setItem("ph", String(nh)); } catch(e2){} });
    }
    if (!f){ const r = pl.querySelector(".yterr"); if (r) r.remove(); }
  }).observe(document.body, {childList:true, subtree:true});
}
