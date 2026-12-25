// 0.76: المظاهر: الحيوي مجاني، والباقي Duvy+ (كلاسيكي، كيوت، رومانسي، خيالي) مع تجربة دقيقتين
Object.assign(T.ar, {st_vibrant:"الحيوي", st_classic:"الكلاسيكي", st_cute:"كيوت", st_romantic:"رومانسي", st_fantasy:"خيالي", th_try:"جرّبه دقيقتين", th_use:"استخدمه", th_prev:"معاينة", th_sub:"اشترك ✦", th_end:"إنهاء", th_show:"مظاهر Duvy+", th_free:"مجاني"});
Object.assign(T.en, {st_vibrant:"Vibrant", st_classic:"Classic", st_cute:"Cute", st_romantic:"Romantic", st_fantasy:"Fantasy", th_try:"Try for 2 min", th_use:"Use", th_prev:"Preview", th_sub:"Subscribe ✦", th_end:"End", th_show:"Duvy+ themes", th_free:"Free"});

const PAID_THEMES = ["classic","cute","romantic","fantasy"];
const THEME_KEYS = ["open","nud","loc","let","drw","gif","games","garden","pet","occ","mem","ups"];
const THEME_MISSING = {classic:["pet","occ","mem","ups"]};
const THEME_LOOK = {
  classic:{a:"#8e1b22", b:"#e8b84a"}, cute:{a:"#ff9ec4", b:"#ffd6e6"},
  romantic:{a:"#d8708a", b:"#e6c77f"}, fantasy:{a:"#4a3520", b:"#d4a24c"}
};

// ===== كتل الألوان =====
function mkBlock(n, s){
  return `html[data-theme=${n}],html[data-dark][data-theme=${n}]{--accent:${s.accent};--ink:${s.ink};--bg:${s.bg};--soft-bg:${s.soft};--faded:${s.faded};--halo:${s.halo};--track:${s.track};--bar-fill:${s.bar};--blur:${s.blur||"none"};--neu-d:${s.soft};
  --page:${s.page};
  --head-bg:${s.headBg};--head-fg:${s.headFg};--head-sh:${s.headSh};--head-r:${s.headR||"0 0 28px 28px"};--head-bd:${s.headBd||"0"};
  --head-btn:${s.headBtn};--head-btn-fg:${s.headFg};--head-btn-bd:0;--head-btn-sh:none;--talk-bg:transparent;
  --btn-bg:${s.btnBg};--btn-fg:${s.btnFg};--btn-sh:${s.btnSh};--btn-r:${s.btnR||"16px"};--btn-bd:${s.btnBd||"0"};--btn-w:700;
  --alt-bg:${s.altBg};--alt-fg:${s.altFg};--alt-bd:${s.altBd};--alt-sh:none;
  --in-bg:${s.inBg};--in-bd:${s.inBd};--in-sh:none;--in-r:${s.inR||"16px"};
  --card-bg:${s.cardBg};--card-bd:${s.cardBd};--card-sh:${s.cardSh};--card-r:${s.cardR||"22px"};--pop-bg:${s.popBg};
  --mine-bg:${s.mineBg};--mine-fg:${s.mineFg};--mine-bd:${s.mineBd||"0"};--mine-sh:${s.mineSh||"none"};
  --their-bg:${s.theirBg};--their-fg:${s.theirFg};--their-bd:${s.theirBd||"0"};--their-sh:${s.theirSh||"none"};--bub-r:${s.bubR};
  --foot-bg:${s.footBg};--foot-bd:${s.footBd};
  --t1:transparent;--t2:transparent;--t3:transparent;--t4:transparent;
  --tile-bg:transparent;--tile-bd:0;--tile-sh:none;--tile-r:20px;--fx:none;
  --m0:${s.m[0]};--m1:${s.m[1]};--m2:${s.m[2]};--i2:${s.i[0]};--i3:${s.i[1]};--i4:${s.i[2]};--i5:${s.i[3]};
  --s1:${s.accent};--s2:${s.i[0]};--s3:${s.m[1]};--s4:${s.i[2]};--s5:${s.soft};
  --h1:${s.m[0]};--h2:${s.accent};--h3:#fff;--r1:${s.m[0]};--r2:${s.m[1]};
  --heart-fg:${s.headFg};--heart-tx:0 2px 6px #0006;--heart-fx:drop-shadow(0 4px 8px #0005);--ring-fg:${s.ink}}`;
}
BLOCKS.classic = mkBlock("classic", {
  accent:"#e8b84a", ink:"#f6ead0", bg:"#150808", soft:"#3a1519", faded:"#b99a86", halo:"#150808", track:"#3a1f22",
  bar:"linear-gradient(90deg,#b3202d,#e8b84a)",
  page:"radial-gradient(circle at 50% 0,#5a141c 0,transparent 62%),radial-gradient(circle at 50% 110%,#3a0f14 0,transparent 55%),#150808",
  headBg:"linear-gradient(135deg,#8e1b22,#5e0f16)", headFg:"#f6dfa0", headSh:"0 6px 18px #000a,inset 0 -2px 0 #e8b84a", headBtn:"#ffffff1f",
  btnBg:"linear-gradient(135deg,#b3202d,#7d1119)", btnFg:"#ffe9a8", btnSh:"0 4px 10px #0008", btnBd:"1px solid #e8b84a",
  altBg:"transparent", altFg:"#e8b84a", altBd:"1px solid #e8b84a", inBg:"#2a1215", inBd:"1px solid #6b4a2a",
  cardBg:"#2a1215e6", cardBd:"1px solid #8a6a2f", cardSh:"0 6px 16px #000a", popBg:"#2a1215",
  mineBg:"linear-gradient(135deg,#b3202d,#7d1119)", mineFg:"#ffeab0", mineBd:"1px solid #e8b84a",
  theirBg:"#f3e2bb", theirFg:"#3a1a10", theirBd:"1px solid #c9a24a", bubR:"8px",
  footBg:"#1f0d10", footBd:"1px solid #6b4a2a", m:["#e8b84a","#d9453d","#f6ead0"], i:["#e8b84a","#f6ead0","#7d1119","#150808"]});
BLOCKS.cute = mkBlock("cute", {
  accent:"#ff6fa3", ink:"#5b3a4a", bg:"#fff4f8", soft:"#ffe1ec", faded:"#a98a98", halo:"#fff", track:"#ffe3ee",
  bar:"linear-gradient(90deg,#ff9ec4,#ffcf8a)",
  page:"radial-gradient(#ffd3e3 2px,transparent 2.6px) 0 0/26px 26px,radial-gradient(#ffe9b8 1.6px,transparent 2.2px) 13px 13px/26px 26px,#fff4f8",
  headBg:"linear-gradient(135deg,#ff9ec4,#ffb3c8)", headFg:"#fff", headSh:"0 8px 0 #ffd0e0,0 12px 18px #ff9ec455", headBtn:"#ffffff55", headR:"0 0 34px 34px",
  btnBg:"linear-gradient(135deg,#ff8fb8,#ffb0cc)", btnFg:"#fff", btnSh:"0 5px 0 #f06a9b", btnR:"22px",
  altBg:"#fff", altFg:"#e0558a", altBd:"2px solid #ffb3cf", inBg:"#fff", inBd:"2px solid #ffd0e1", inR:"20px",
  cardBg:"#ffffff", cardBd:"2px solid #ffd9e6", cardSh:"0 6px 0 #ffe6ef", cardR:"26px", popBg:"#fff",
  mineBg:"linear-gradient(135deg,#ff9ec4,#ffb7cf)", mineFg:"#fff", mineSh:"0 3px 0 #f06a9b88",
  theirBg:"#fff", theirFg:"#5b3a4a", theirBd:"2px solid #ffd9e6", bubR:"24px",
  footBg:"#fff", footBd:"2px solid #ffe3ee", m:["#ff6fa3","#7fd6b5","#8fb8ff"], i:["#ffb3cf","#ffd86b","#e0558a","#fff"]});
BLOCKS.romantic = mkBlock("romantic", {
  accent:"#c9566e", ink:"#4a2b33", bg:"#fff8f1", soft:"#fbe3e3", faded:"#9c7c80", halo:"#fff8f1", track:"#f6e3dc",
  bar:"linear-gradient(90deg,#d8708a,#e6c77f)",
  page:"radial-gradient(circle at 15% 0,#ffd6dc99,transparent 50%),radial-gradient(circle at 95% 100%,#f1dba988,transparent 50%),#fff8f1",
  headBg:"linear-gradient(135deg,#d8708a,#b6465f)", headFg:"#fff6e6", headSh:"0 8px 18px #b6465f66,inset 0 -3px 0 #e6c77f", headBtn:"#ffffff30", headR:"0 0 30px 30px",
  btnBg:"linear-gradient(135deg,#d8708a,#b6465f)", btnFg:"#fff6e6", btnSh:"0 5px 12px #b6465f55", btnBd:"1px solid #e6c77f", btnR:"20px",
  altBg:"#fff", altFg:"#b6465f", altBd:"1.5px solid #e6c77f", inBg:"#fffdf9", inBd:"1.5px solid #ecd6a8",
  cardBg:"#fffdf9", cardBd:"1.5px solid #ecd6a8", cardSh:"0 8px 18px #c9566e22", cardR:"24px", popBg:"#fffdf9",
  mineBg:"linear-gradient(160deg,#e08ca0,#b6465f)", mineFg:"#fff6e6", mineBd:"2px solid #e6c77f", mineSh:"0 4px 10px #b6465f44,inset 0 6px 8px #ffffff40",
  theirBg:"#fffdf9", theirFg:"#4a2b33", theirBd:"2px solid #ecd6a8", theirSh:"inset 0 6px 8px #ffffff", bubR:"22px",
  footBg:"#fffdf9", footBd:"1.5px solid #ecd6a8", m:["#c9566e","#d9a441","#8e6bb3"], i:["#e6c77f","#fbe3e3","#b6465f","#fff"]});
BLOCKS.fantasy = mkBlock("fantasy", {
  accent:"#d4a24c", ink:"#f1e2bf", bg:"#17100a", soft:"#3a2a1a", faded:"#b49a73", halo:"#17100a", track:"#3a2a1a",
  bar:"linear-gradient(90deg,#8e5a1f,#e0b865)",
  page:"radial-gradient(circle at 50% 8%,#4a3520 0,transparent 60%),radial-gradient(circle at 50% 100%,#2a1c10,transparent 55%),#17100a",
  headBg:"linear-gradient(135deg,#4a3520,#2e2010)", headFg:"#ecd49a", headSh:"0 6px 18px #000a,inset 0 -2px 0 #d4a24c", headBtn:"#ffffff1a",
  btnBg:"linear-gradient(135deg,#7a5527,#4a3520)", btnFg:"#f4dfaa", btnSh:"0 4px 10px #000a", btnBd:"1px solid #d4a24c", btnR:"12px",
  altBg:"transparent", altFg:"#d4a24c", altBd:"1px solid #d4a24c", inBg:"#2a1c10", inBd:"1px solid #6b4f2a", inR:"12px",
  cardBg:"#33261aee", cardBd:"1px solid #7a5a2e", cardSh:"0 6px 16px #000a", cardR:"14px", popBg:"#33261a",
  mineBg:"#ead7a6", mineFg:"#3b2a14", mineBd:"1px solid #a67c3d", mineSh:"2px 3px 0 #0007",
  theirBg:"#cdb98c", theirFg:"#2e2010", theirBd:"1px solid #8a6a3a", theirSh:"2px 3px 0 #0007", bubR:"4px",
  footBg:"#241910", footBd:"1px solid #6b4f2a", m:["#d4a24c","#9bb06a","#c0594a"], i:["#d4a24c","#f1e2bf","#8e5a1f","#17100a"]});

// ===== CSS خاص بكل مظهر =====
function themeExtraCss(){
  let css = `
html:not([data-theme=vibrant]) body .msg.cldb{clip-path:none!important;padding:8px 13px 10px!important;margin:3px 6px!important;border-radius:var(--bub-r)!important}
html:not([data-theme=vibrant]) body .msg.cldb::before,html:not([data-theme=vibrant]) body .msg.cldb::after{content:none!important;display:none!important}
html[data-theme=classic] .msg{-webkit-mask:radial-gradient(circle 7px at 0 50%,#0000 97%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,#0000 97%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 7px at 0 50%,#0000 97%,#000) left/51% 100% no-repeat,radial-gradient(circle 7px at 100% 50%,#0000 97%,#000) right/51% 100% no-repeat;padding-inline:16px!important}
html[data-theme=cute] .msg{border-radius:24px}
html[data-theme=cute] .msg.me{border-end-end-radius:8px}html[data-theme=cute] .msg:not(.me){border-end-start-radius:8px}
html[data-theme=romantic] .msg{position:relative}
html[data-theme=romantic] body .msg.me{background:linear-gradient(#ffffff40,#ffffff00 55%),var(--mine-bg)}
html[data-theme=fantasy] .msg{border-radius:3px}
html[data-theme=fantasy] body .msg.me{background:radial-gradient(circle 8px at calc(100% - 16px) calc(100% - 4px),#c0392b 0 6px,#7d1f14 7px,transparent 8px),repeating-linear-gradient(0deg,#0000 0 21px,#a67c3d22 21px 22px),var(--mine-bg);padding-bottom:16px!important}
html[data-theme=fantasy] .msg:not(.me){background:linear-gradient(to bottom right,#0000 49%,#8a6a3a55 50%) left top/50% 13px no-repeat,linear-gradient(to bottom left,#0000 49%,#8a6a3a55 50%) right top/50% 13px no-repeat,var(--their-bg);padding-top:16px!important}
html[data-theme=fantasy] .msg .time,html[data-theme=classic] .msg:not(.me) .time{opacity:.7}
@keyframes thFlick{0%,100%{filter:brightness(1) drop-shadow(0 0 3px #ffb34755)}50%{filter:brightness(1.18) drop-shadow(0 0 7px #ffb347aa)}}
@keyframes thFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes thBeat{0%,100%{transform:scale(1)}45%{transform:scale(1.07)}}
@keyframes thGlow{0%,100%{filter:drop-shadow(0 0 2px #e8b84a44)}50%{filter:drop-shadow(0 0 8px #e8b84acc)}}
@keyframes thSpark{0%,100%{filter:drop-shadow(0 0 2px #e6c77f66)}50%{filter:drop-shadow(0 0 9px #ffd98acc) brightness(1.08)}}
html[data-theme=classic] .grid .round{animation:thGlow 3.6s ease-in-out infinite}
html[data-theme=cute] .grid .round{animation:thFloat 3s ease-in-out infinite}
html[data-theme=romantic] .grid .round{animation:thSpark 3.4s ease-in-out infinite}
html[data-theme=fantasy] .grid .round{animation:thFlick 2.8s ease-in-out infinite}
.grid button:nth-child(2n) .round{animation-delay:-1.1s!important}.grid button:nth-child(3n) .round{animation-delay:-2.1s!important}
#jar_mini .th,#aimini .th{display:none}
`;
  for (const th of PAID_THEMES){
    const miss = THEME_MISSING[th] || [];
    for (const k of THEME_KEYS.filter(k => !miss.includes(k)))
      css += `html[data-theme=${th}] #${k} .round{background:url(themes/${th}/${k}.webp) center/contain no-repeat!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
html[data-theme=${th}] #${k} .round>*{display:none!important}\n`;
    css += `html[data-theme=${th}] #jar_mini svg{display:none}html[data-theme=${th}] #jar_mini{background:url(themes/${th}/jar.webp) center/contain no-repeat!important;width:44px!important;height:44px!important}
html[data-theme=${th}] #aimini{background:url(themes/${th}/ai.webp) center/contain no-repeat!important;border-radius:0!important;box-shadow:none!important;border:0!important;background-color:transparent!important}html[data-theme=${th}] #aimini>*{display:none!important}
html[data-theme=${th}] #dq_btn{background:var(--btn-bg)!important;color:var(--btn-fg)!important}\n`;
  }
  return css;
}
(()=>{ const st = document.createElement("style"); st.id = "theme-css2"; st.textContent = themeExtraCss(); document.head.append(st); })();

// ===== المعاينة: دقيقتان، محلية، لا تُحفظ =====
window.__prev = null;
function previewBar(){
  let bar = document.getElementById("prevbar");
  if (!window.__prev){ if (bar) bar.remove(); return; }
  if (!bar){
    bar = el("div"); bar.id = "prevbar";
    bar.style.cssText = "position:fixed;top:0;inset-inline:0;z-index:99999;display:flex;gap:8px;align-items:center;justify-content:center;padding:6px 8px;background:#111c;color:#fff;font:700 13px sans-serif;backdrop-filter:blur(6px)";
    const txt = el("span"); txt.id = "prevtxt";
    const sub = button(t("th_sub"), "", ()=>{ endPreview(); showPlusScreen(typeof showHome==="function" ? showHome : ()=>{}); });
    const end = button(t("th_end"), "alt", ()=>{ endPreview(); if (typeof showHome==="function") showHome(); });
    for (const b of [sub, end]) b.style.cssText += ";min-height:0;padding:5px 12px;font-size:13px;border-radius:14px;margin:0;width:auto";
    bar.append(txt, sub, end); document.body.append(bar);
  }
  const left = Math.max(0, Math.round((window.__prev.until - Date.now())/1000));
  document.getElementById("prevtxt").textContent = `${t("th_prev")} ${t("st_"+window.__prev.style)} · ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;
}
function endPreview(){
  if (!window.__prev) return;
  clearInterval(window.__prev.timer); window.__prev = null; previewBar(); applyLook();
}
function startPreview(style){
  endPreview();
  window.__prev = {style, until: Date.now()+120000, timer: setInterval(()=>{ if (Date.now() >= window.__prev.until){ endPreview(); if (typeof showHome==="function") showHome(); } else previewBar(); }, 1000)};
  applyLook(); previewBar();
  if (typeof showHome==="function") showHome();
}

// ===== بطاقة اختيار المظهر =====
const themeSwatch = n => n==="vibrant" ? "linear-gradient(90deg,#FF4757,#2ED573)" : `linear-gradient(90deg,${THEME_LOOK[n].a},${THEME_LOOK[n].b})`;
window.styleCard = function(){
  const c = styleCard0(); if (typeof bgControls === "function") c.append(...bgControls());
  return c;
};
function styleCard0(){
  const card = el("div","card"), now = look();
  const pick = (style, tone) => run(null, async()=>{
    me.style = style; me.tone = tone;
    try { await rpc("save_look", {p_style:style, p_tone:tone}); } catch(e){}
    applyLook(); ping(); card.replaceWith(window.styleCard());
  });
  card.append(el("b","",t("style_t")));
  ["vibrant", ...PAID_THEMES].forEach(name => {
    const locked = name!=="vibrant" && typeof plusLocked==="function" && plusLocked();
    const row = el("div"); row.style.cssText = "display:flex;gap:6px;align-items:stretch;margin:6px 0";
    const b = button(t("st_"+name)+plusMark(name!=="vibrant"), "swatch"+(now.style===name ? " on" : ""), ()=>{ if (locked) startPreview(name); else pick(name, now.tone); });
    b.style.background = themeSwatch(name); b.style.flex = "1"; b.style.margin = "0";
    row.append(b);
    if (locked){ const tr = button(t("th_try"), "alt", ()=>startPreview(name)); tr.style.cssText += ";flex:none;width:auto;margin:0;font-size:13px;padding:6px 12px"; row.append(tr); }
    card.append(row);
  });
  if (now.style === "vibrant"){
    card.append(el("b","",t("tone_t")));
    const tones = el("div","kinds");
    Object.keys(TONES).forEach(name => {
      const b = button(t("tn_"+name)+plusMark(["night","sunset","mint"].includes(name)), "swatch"+(now.tone===name ? " on" : ""), ()=>pick(now.style, name));
      b.style.background = `linear-gradient(90deg,${TONES[name][0]},${TONES[name][1]})`;
      tones.append(b);
    });
    card.append(tones);
  }
  return card;
}

// ===== شاشة Duvy+: عرض المظاهر =====
{
  const orig = window.showPlusScreen;
  if (orig) window.showPlusScreen = function(){
    orig.apply(this, arguments);
    const c = document.getElementById("bl_c"); if (!c || document.getElementById("th_show")) return;
    const box = el("div","card"); box.id = "th_show";
    box.append(el("b","",t("th_show")));
    const row = el("div"); row.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:8px";
    PAID_THEMES.forEach(n => {
      const cell = el("div"); cell.style.cssText = "text-align:center";
      const strip = el("div"); strip.style.cssText = `display:flex;justify-content:center;gap:2px;padding:8px 4px;border-radius:16px;background:${themeSwatch(n)}`;
      ["open","gif","garden","games"].forEach((k,i) => { const im = el("img"); im.src = `themes/${n}/${k}.webp`; im.style.cssText = `width:34px;height:34px;animation:thFloat 2.6s ease-in-out ${-i*.5}s infinite`; im.onerror = ()=>im.remove(); strip.append(im); });
      const bt = button(t("st_"+n)+" · "+t("th_try"), "alt", ()=>startPreview(n)); bt.style.cssText += ";font-size:12px;padding:6px 4px;margin:6px 0 0;width:100%";
      cell.append(strip, bt); row.append(cell);
    });
    box.append(row); c.insertBefore(box, c.firstChild);
  };
}
