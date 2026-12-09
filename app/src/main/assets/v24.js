// 0.24: فقاعات غيمة، شارات الرسائل الجديدة، وإصلاح صورة «حيواننا»
(()=>{ const st = document.createElement("style"); st.textContent = `
.msg{border-radius:26px 30px 28px 24px / 24px 26px 24px 28px !important;padding:10px 16px !important;position:relative;box-shadow:0 2px 3px #0002,inset 0 -3px 6px #0000000d}
.msg.me{border-radius:30px 26px 24px 28px / 26px 24px 28px 24px !important}
.msg::before,.msg::after{content:"";position:absolute;bottom:-5px;border-radius:50%;background:inherit;box-shadow:0 1px 2px #0002;z-index:-1}
.msg::before{width:14px;height:14px;inset-inline-end:14px}
.msg::after{width:8px;height:8px;bottom:-10px;inset-inline-end:8px}
.msg.me::before{inset-inline-end:auto;inset-inline-start:14px}.msg.me::after{inset-inline-end:auto;inset-inline-start:8px}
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
