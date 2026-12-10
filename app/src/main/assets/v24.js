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
// 0.25: أيقونة التسجيل الصوتي: موجة صوت متحركة بدل صورة الهمس
(()=>{ const st = document.createElement("style"); st.textContent = `
.wave{display:inline-flex;align-items:center;gap:3px;height:28px}
.wave i{display:block;width:4px;border-radius:3px;background:linear-gradient(var(--h1,#e0568a),var(--h2,#8e3fc4));height:10px;animation:wv 1.1s ease-in-out infinite}
.wave i:nth-child(2){animation-delay:.15s}.wave i:nth-child(3){animation-delay:.3s}.wave i:nth-child(4){animation-delay:.45s}.wave i:nth-child(5){animation-delay:.6s}
@keyframes wv{0%,100%{height:8px}50%{height:26px}}`; document.head.append(st); })();
window.whisper = () => '<span class="wave" aria-label="🎤"><i></i><i></i><i></i><i></i><i></i></span>';
// 0.25: تطبيق حزمة اللغة (إن وُجدت) وزر اختيار اللغة بالإعدادات
(()=>{
  const P = window.LANG_PACK && LANG_PACK[lang];
  if (P){
    Object.assign(T[lang], P.T);
    if (P.WORDS) WORDS[lang] = P.WORDS;
    if (P.IDEAS) IDEAS[lang] = P.IDEAS;
    if (P.IDEA_EX) IDEA_EX[lang] = P.IDEA_EX;
    if (P.PAIRS) PAIRS[lang] = P.PAIRS;
  }
})();
window.langCard = function(){
  const box = el("div","card"), sel = el("select");
  const auto = el("option","",t("lang_auto")); auto.value = ""; sel.append(auto);
  UI_LANGS.forEach(([c, n]) => { const o = el("option","",n); o.value = c; sel.append(o); });
  let cur = ""; try { cur = localStorage.getItem("uiLang") || ""; } catch(e){}
  sel.value = cur;
  sel.onchange = () => { try { sel.value ? localStorage.setItem("uiLang", sel.value) : localStorage.removeItem("uiLang"); } catch(e){} location.reload(); };
  box.append(el("b","",t("lang_t")), sel);
  return box;
};
