// 0.24: فقاعات غيمة، شارات الرسائل الجديدة، وإصلاح صورة «حيواننا»
(()=>{ const st = document.createElement("style"); st.textContent = `
html[data-theme] .msg,.msg{border-radius:30px 38px 34px 26px / 34px 30px 36px 32px !important;padding:14px 22px !important;position:relative;isolation:isolate;border:none !important;box-shadow:none !important;filter:drop-shadow(0 2px 3px #0003);margin:8px 6px}
html[data-theme] .msg.me,.msg.me{border-radius:38px 30px 26px 34px / 30px 34px 32px 36px !important}
.msg::before,.msg::after{content:"";position:absolute;border-radius:50%;background:inherit;z-index:-1}
.msg::before{width:34px;height:30px;top:-11px;inset-inline-start:16%}
.msg::after{width:40px;height:30px;bottom:-10px;inset-inline-end:14%}
.msg.me::before{inset-inline-start:auto;inset-inline-end:16%}.msg.me::after{inset-inline-end:auto;inset-inline-start:14%}
button.tile{position:relative}
.tbadge{position:absolute;top:-4px;inset-inline-end:6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e53950;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px #0005;animation:tbpulse 1.8s ease-in-out infinite;z-index:2}
@keyframes tbpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}`; document.head.append(st); })();
(()=>{
  const orig = window.petTile;
  window.petTile = function(){
    if (orig) orig();
    rpc("pet_get").then(p=>{
      if (p && p.kind){ let old = null; try { old = localStorage.getItem("petKind"); localStorage.setItem("petKind", p.kind); } catch(e){} window.__petKind = p.kind; if (old !== p.kind && orig) orig(); }
    }).catch(()=>{});
    rpc("badges").then(b=>{
      [["open", b && b.chat], ["let", b && b.letters]].forEach(([id, n])=>{
        const tile = document.getElementById(id); if (!tile) return;
        tile.querySelector(".tbadge")?.remove();
        if (n > 0) tile.append(el("span","tbadge", n > 99 ? "99+" : String(n)));
      });
    }).catch(()=>{});
  };
})();
