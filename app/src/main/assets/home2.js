// 0.15: شاشة رئيسية بصفحة وحدة بلا تمرير، شريط متحرك للتاريخ، عدّادات حديثة، وستارة الإعدادات
Object.assign(T.ar, {since_line:"معاً منذ", mood_p_short:"مزاج شريكك"});
Object.assign(T.en, {since_line:"Together since", mood_p_short:"Partner mood"});

const lineIcon = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const STAT_ICON = {
  s_m: lineIcon(`<path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1h-8l-5 4v-4H4a1 1 0 01-1-1V6a1 1 0 011-1z"/><path d="M8 10h8M8 13h5"/>`),
  s_w: lineIcon(`<path d="M5 4h14v16H5z"/><path d="M8.500 9h7M8.500 12.500h7M8.500 16h4"/>`),
  s_e: lineIcon(`<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500q3.500 3.500 7 0"/><path d="M9 9.500v.5M15 9.500v.5"/>`),
  s_g: lineIcon(`<rect x="3.500" y="9" width="17" height="11" rx="2"/><path d="M3 9h18v-3H3zM12 6v14"/><path d="M12 6c-1-3-5-3.500-5-1.500S11 6 12 6zM12 6c1-3 5-3.500 5-1.500S13 6 12 6z"/>`),
  s_h: lineIcon(`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>`)
};
function statChip(id, label){
  const b = el("button","chip"), num = el("b","","…");
  num.id = id;
  const ic = el("span","ci"); ic.innerHTML = STAT_ICON[id];
  b.append(ic, num, el("small","",label));
  b.onclick = ()=>{
    if (num.dataset.full === undefined) return;
    const {pop, card} = popup();
    card.append(el("div","huge",num.dataset.full), el("b","",label));
    pop.onclick = ()=>pop.remove();
  };
  return b;
}
function statItem(id, label){
  const item = el("span","si"), ic = el("em"), num = el("b","","…");
  ic.innerHTML = STAT_ICON[id]; num.dataset.s = id; ic.style.display = "inline-flex";
  item.append(ic, num, el("small","",label));
  item.onclick = ()=>{
    if (num.dataset.full === undefined) return;
    const {pop, card} = popup();
    card.append(el("div","huge",num.dataset.full), el("b","",label));
    pop.onclick = ()=>pop.remove();
  };
  return item;
}
function setStat(id, value){
  const text = value > 9999 ? "+9999" : String(value);
  document.querySelectorAll(`[data-s="${id}"]`).forEach(num => { num.dataset.full = Number(value).toLocaleString("en-US"); num.textContent = text; });
}

const css2 = document.createElement("style");
css2.textContent = `
#app.home2{position:fixed;inset:0;height:100dvh;overflow:hidden;display:flex;flex-direction:column;padding:0}
#app.home2 .page.home{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:clamp(4px,1.1dvh,10px);padding:calc(env(safe-area-inset-top) + 8px) 14px 12px}
.toprow{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px}
.toprow>.side{display:flex;align-items:center;min-width:0}.toprow>.side.end{justify-content:flex-end}
.toprow #heart{width:clamp(66px,10.5dvh,88px);height:clamp(58px,9dvh,76px);justify-self:center}
.toprow #heart b{font-size:11px;inset:0 12% 18%}
.toprow .gift-mini{font-size:30px;line-height:1;display:flex}.toprow .gift-mini .gi{display:flex;width:36px;height:36px}.toprow .gift-mini svg{width:100%;height:100%}
.toprow .gift-mini .wtxt{font-size:10px;max-width:80px}
.mini-btn{width:44px;height:44px;border-radius:15px;padding:0;display:flex;align-items:center;justify-content:center;font-size:22px}
.mini-btn svg{width:26px!important;height:26px!important}
.ticker{overflow:hidden;direction:ltr;border-radius:14px;padding:5px 0;background:var(--card-bg,#ffffffd9);border:var(--card-bd,0);box-shadow:var(--card-sh,0 2px 6px #0002);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.ticker .track{display:flex;width:max-content;animation:tickr 22s linear infinite}
.ticker span{padding:0 22px;white-space:nowrap;font-size:13px;font-weight:700;color:var(--accent,#7a0e2e);direction:rtl}
.ticker.static{-webkit-mask-image:none;mask-image:none;text-align:center}.ticker.static span{display:block;padding:0 10px}
.ticker.stats span.si{display:inline-flex;align-items:center;gap:6px;padding:0 18px}
.ticker.stats .si b{font-size:14px;direction:ltr;color:var(--ink)}.ticker.stats .si small{font-size:11px;opacity:.75;font-weight:600}
.ticker.stats .si em{font-style:normal;color:var(--accent)}
@keyframes tickr{from{transform:translateX(-50%)}to{transform:translateX(0)}}
.chips{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
button.chip{display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 2px 5px;border-radius:16px;min-width:0;background:var(--card-bg,#ffffffd9);border:var(--card-bd,0);box-shadow:var(--card-sh,0 2px 6px #0002);color:var(--ink)}
button.chip .ci{display:flex;color:var(--accent);opacity:.95}
button.chip b{font-size:14px;direction:ltr;line-height:1.1;color:var(--ink)}
button.chip small{font-size:10px;opacity:.75;line-height:1.1;white-space:nowrap}
#app.home2 .grid{flex:1;min-height:0;grid-template-rows:repeat(4,1fr);gap:0 8px;align-items:center}
#app.home2 button.tile{height:100%;justify-content:center;font-size:clamp(11px,1.6dvh,13px);gap:4px;min-height:0}
html[data-theme] #app.home2 button.tile .round{width:clamp(46px,9.2dvh,72px);height:clamp(46px,9.2dvh,72px)}
#app.home2 button.tile .round svg,#app.home2 button.tile .round .pokeicon{width:62%;height:62%;font-size:clamp(20px,3.6dvh,28px)}
.sheet{position:fixed;bottom:8px;inset-inline:10px;z-index:15;display:flex;flex-direction:column;gap:6px;max-height:42%;overflow:auto}
.sheet:empty,.sheet>div:empty{display:none}
.pull{position:fixed;left:0;top:34%;width:30px;height:78px;padding:0;border:0;background:none;box-shadow:none;z-index:21;touch-action:none;display:flex;align-items:center;justify-content:flex-start}
.pull svg{width:20px;height:44px;filter:drop-shadow(1px 2px 3px #0005);animation:nudgeR 2.400s ease-in-out infinite}
.pull.drag svg{animation:none}
@keyframes nudgeR{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}
.curtain{position:fixed;inset:0;z-index:20;transform:translateX(-100%);background:var(--page,#f4eadb);background-image:repeating-linear-gradient(90deg,#00000012 0 2px,transparent 2px 38px),linear-gradient(90deg,#ffffff22,#00000022);box-shadow:6px 0 24px #0005;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--ink);font-weight:700;font-size:20px;pointer-events:none}
.curtain svg{width:64px;height:64px;color:var(--accent)}
`;
document.head.append(css2);

const COG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.200"/><path d="M19.400 15a1.700 1.700 0 00.3 1.800l.1.1a2 2 0 11-2.800 2.800l-.1-.1a1.700 1.700 0 00-1.800-.3 1.700 1.700 0 00-1 1.500V21a2 2 0 11-4 0v-.1a1.700 1.700 0 00-1.100-1.500 1.700 1.700 0 00-1.800.3l-.1.1a2 2 0 11-2.800-2.800l.1-.1a1.700 1.700 0 00.3-1.800 1.700 1.700 0 00-1.500-1H3a2 2 0 110-4h.1a1.700 1.700 0 001.500-1.100 1.700 1.700 0 00-.3-1.800l-.1-.1a2 2 0 112.800-2.800l.1.1a1.700 1.700 0 001.800.3H9a1.700 1.700 0 001-1.500V3a2 2 0 114 0v.1a1.700 1.700 0 001 1.500 1.700 1.700 0 001.800-.3l.1-.1a2 2 0 112.800 2.800l-.1.1a1.700 1.700 0 00-.3 1.800V9a1.700 1.700 0 001.500 1H21a2 2 0 110 4h-.1a1.700 1.700 0 00-1.500 1z"/></svg>`;

// مثلث على حافة الشاشة اليسرى: يُسحب إلى اليمين كالستارة فتفتح الإعدادات
function curtainPull(openFn){
  const sheet = el("div","curtain"), tab = el("button","pull");
  sheet.innerHTML = `${COG}<span>${t("settings")}</span>`;
  tab.setAttribute("aria-label", t("settings"));
  tab.innerHTML = `<svg viewBox="0 0 20 44"><path d="M0 2Q0 0 2 1L19 20q2 2 0 4L2 43Q0 44 0 42z" fill="var(--accent)" stroke="#fff" stroke-opacity=".7" stroke-width="1.500"/></svg>`;
  let down = false, sx = 0, moved = 0, x = 0;
  const vw = ()=>innerWidth;
  const set = v => { x = Math.min(Math.max(v, 0), vw()); sheet.style.transform = `translateX(${x - vw()}px)`; tab.style.transform = `translateX(${x}px)`; };
  const settle = open => {
    sheet.style.transition = tab.style.transition = "transform .28s ease-out"; set(open ? vw() : 0);
    if (open) setTimeout(openFn || showSettings, 300);
    else setTimeout(()=>{ sheet.style.transition = tab.style.transition = ""; }, 300);
  };
  tab.addEventListener("pointerdown", e => { down = true; sx = e.clientX; moved = 0; tab.setPointerCapture(e.pointerId); tab.classList.add("drag"); sheet.style.transition = tab.style.transition = ""; });
  tab.addEventListener("pointermove", e => { if (!down) return; moved = Math.max(moved, Math.abs(e.clientX - sx)); set(e.clientX - sx + 0); });
  const end = ()=>{ if (!down) return; down = false; tab.classList.remove("drag"); settle(moved < 8 || x > vw() * .33); };
  tab.addEventListener("pointerup", end); tab.addEventListener("pointercancel", end);
  return [sheet, tab];
}

function showHome(){
  back = null;
  screen(couple.partner_name, `<div class="page home">
    <div class="toprow"><div class="side" id="sideL"></div><div id="hc"></div><div class="side end" id="sideR"></div></div>
    <div class="ticker static"><span id="trk"></span></div>
    <div class="ticker stats" id="stats"><div class="track" id="trk2"></div></div>
    <div class="grid" id="grid"></div></div><div class="sheet"><div id="upset"></div><div id="perms"></div><div id="hint"></div><div id="note"></div></div>`);
  document.querySelector("header").remove();
  app.className = "home2";
  $("hc").replaceWith(heartBox());
  beatNow();
  const shown = couple.since;
  rpc("my_couple").then(c => { if (c && couple && c.id===couple.id && c.since!==shown && $("stats")){ couple = c; showHome(); } }).catch(()=>{});
  const from = new Date(couple.since);
  const days = Math.max(0, Math.round((new Date().setHours(12,0,0,0) - new Date(from).setHours(12,0,0,0)) / 86400000));
  const line = `❤ ${t("since_line")} ${from.toLocaleDateString(lang, {year:"numeric", month:"long", day:"numeric"})} · ${days} ${t("days")} ❤`;
  $("trk").textContent = line;
  // العدادات شريط متحرك كالإعلان: مجموعتان متطابقتان لتدور بلا انقطاع
  for (let copy = 0; copy < 2; copy++) [["s_m","msgs"],["s_w","words"],["s_e","emojis"],["s_g","gifts"],["s_h","hours"]].forEach(([id, k]) => $("trk2").append(statItem(id, t(k))));
  const female = me.gender==="female";
  [["open",t("chat"),showChat], ["nud",t("nudges"),showNudges], ["loc",t("loc_t"),()=>sendLocation($("loc"))],
   ["let",t("letters"),showLetters], ["drw",t("draw"),showDraw], ["gif",t("gifts"),showGifts],
   ["games",t("games"),showGames], ["garden",t("garden"),showGarden], ["pet",t("pet"),showPet],
   ["occ",t("occ"),showOccasions], ["mem",t("memories"),showMemories], ["ups",t("upset"),showUpset]
  ].forEach(([id, label, go], index) => {
    const b = el("button","tile"), round = el("span","round");
    round.innerHTML = tint(ICONS[id], "icons", index);
    b.id = id; b.append(round, el("span","",label)); b.onclick = go; $("grid").append(b);
  });
  playIcons();
  if (typeof petTile === "function") petTile();
  // زر المزاج (للشريكة) أو وجه مزاج الشريك (للشريك) في زاوية الصف العلوي
  if (female){
    const m = el("button","mini-btn"); m.innerHTML = tint(ICONS.mood, "icons", 4); m.setAttribute("aria-label", t("mood")); m.onclick = showMood; $("sideR").append(m);
  } else {
    rpc("mood_phase", {p_today:todayIso(), p_partner:true}).then(phase => {
      if (!$("sideR") || !FACE[phase]) return;
      const m = el("button","mini-btn", FACE[phase]); m.setAttribute("aria-label", t("mood_p_short"));
      m.onclick = ()=>{ const {pop, card} = popup(); const g = gauge(phase); g.prepend(el("div","",t("mood_p"))); g.append(el("p","",t("h_"+phase))); card.append(g); pop.onclick = ()=>pop.remove(); };
      $("sideR").append(m);
    }).catch(()=>{});
  }
  const stats = $("stats"), card = permsCard();
  if (card) $("perms").append(card);
  linkDevice().catch(()=>{});
  upsetInto($("upset")).catch(()=>{});
  api("/rest/v1/gifts?select=id,kind,featured,recipient&limit=1000").then(rows => {
    if (typeof fxCheck==="function") fxCheck(rows);
    if (!stats.isConnected) return;
    setStat("s_g", rows.length);
    const f = rows.find(g => g.featured && g.recipient===session.uid);
    if (f && !localStorage.getItem("hideGift")){ const w = el("div","gift-mini"); w.append(giftView(f.kind)); if (typeof FX_KINDS!=="undefined" && FX_KINDS.includes(f.kind)) w.onclick = ()=>playFx(f.kind); $("sideL").append(w); }
  }).catch(()=>{});
  rpc("couple_stats").then(r => {
    if (!stats.isConnected) return;
    setStat("s_m", r.messages); setStat("s_w", r.words); setStat("s_e", r.emojis); setStat("s_h", r.hours || 0);
  }).catch(fail);
  const [sheet, tab] = curtainPull();
  app.append(sheet, tab);
}
