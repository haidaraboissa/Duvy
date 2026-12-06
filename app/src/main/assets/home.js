// 0.15: الواجهة الجديدة: بيت خشبي ثم غرفة نتجوّل فيها
Object.assign(T.ar, {knock:"اطرق الباب", drag_hint:"اسحب يميناً ويساراً لتتجوّل في البيت", n_nudge:"🕊️ حمامة وصلت من {n}"});
Object.assign(T.en, {knock:"Knock on the door", drag_hint:"Drag left and right to look around", n_nudge:"🕊️ A dove arrived from {n}"});

const homeCss = document.createElement("style");
homeCss.textContent = `
#app.home3d{position:fixed;inset:0;height:100dvh;overflow:hidden;background:#1a0d04;padding:0}
#app.home3d .err{position:fixed;bottom:4px;inset-inline:8px;z-index:30}
.scene{position:fixed;inset:0;overflow:hidden;direction:ltr;user-select:none;-webkit-user-select:none}
.door-scene{position:absolute;inset:0;z-index:5;transition:opacity .5s}
.door-scene svg{transition:transform 1.3s cubic-bezier(.6,0,.9,.4);transform-origin:50% 56%}
.door-scene.open svg{transform:scale(3.2)}
.door-scene.gone{opacity:0;pointer-events:none}
#doorpanel{transform-box:fill-box;transform-origin:left center;transition:transform .8s cubic-bezier(.3,.8,.3,1)}
.door-scene.open #doorpanel{transform:scaleX(.12)}
.lant{animation:glowp 3s ease-in-out infinite}
.knock{position:absolute;bottom:7%;left:50%;transform:translateX(-50%);padding:10px 22px;border-radius:22px;background:#2b1708cc;color:#ffe2a8;font-weight:700;font-size:15px;border:1px solid #e5b84d88;animation:knockp 2.2s ease-in-out infinite;pointer-events:none;white-space:nowrap}
.door-scene.open .knock{opacity:0}
.flash{position:absolute;inset:0;background:radial-gradient(circle,#fff3cf,#ffc766 60%,#e08a2e);opacity:0;pointer-events:none;z-index:6;transition:opacity .4s}
.flash.on{opacity:1}
.room{position:absolute;inset:0;touch-action:none;cursor:grab;overflow:hidden;background:#2b1708}
.room .layer{position:absolute;left:0;top:0;height:100%;will-change:transform;direction:ltr}
.room .vign{position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse at 50% 45%,transparent 45%,#1a0d0499 100%)}
.room .hot{position:absolute;padding:0;border:0;background:transparent;border-radius:18px;box-shadow:none;color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}
.room .hot:active{background:#ffe2a822}
.room .hot .tag{position:absolute;left:50%;bottom:calc(var(--v)*14);transform:translateX(-50%);padding:3px 10px;border-radius:12px;background:#2b1708b8;color:#ffe9bd;font-size:12px;font-weight:700;white-space:nowrap;border:1px solid #e5b84d66;pointer-events:none;box-shadow:0 2px 6px #0006}
.room .ov{position:absolute;pointer-events:none}
.plaque{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:calc(var(--u)*10);background:linear-gradient(160deg,#4d3118,#2b1a0b);border:calc(var(--u)*3) solid #c9a24a;box-shadow:inset 0 0 8px #000a,0 3px 6px #0008;color:#ffe9bd;pointer-events:none;text-align:center;line-height:1.1}
.plaque b{font-size:calc(var(--u)*30);color:#ffd77a}.plaque small{font-size:calc(var(--u)*17);opacity:.9}
.shelf-item{position:absolute;display:flex;align-items:flex-end;justify-content:center;pointer-events:none;font-size:calc(var(--u)*64);line-height:1;filter:drop-shadow(0 4px 4px #0008)}
.shelf-item .gi{display:flex;width:100%;height:100%;align-items:flex-end;justify-content:center}.shelf-item svg{width:100%;height:100%}
.pet-bob{animation:bob 2.6s ease-in-out infinite;filter:drop-shadow(0 6px 5px #0007)}
.tank{position:absolute;border-radius:calc(var(--u)*14);background:linear-gradient(#bfeaff99,#4fa8d466);border:calc(var(--u)*5) solid #ffffffaa;box-shadow:inset 0 0 20px #fff6;overflow:hidden;pointer-events:none}
.tank i{position:absolute;bottom:-10px;width:8px;height:8px;border-radius:50%;background:#fff9;animation:rise2 3.4s linear infinite}
.sway{transform-box:fill-box;transform-origin:50% 0;animation:swayk 6s ease-in-out infinite}.sway2{transform-box:fill-box;transform-origin:50% 0;animation:swayk 7s ease-in-out infinite reverse}
.fire{transform-box:fill-box;transform-origin:50% 100%;animation:flick .45s ease-in-out infinite alternate}
.flame{transform-box:fill-box;transform-origin:50% 100%;animation:flick .5s ease-in-out infinite alternate}
.glow{animation:glowp 3.2s ease-in-out infinite}
.steam{animation:steam 3s ease-in-out infinite}
.dove .head{transform-box:fill-box;transform-origin:30% 80%;animation:tilt 4.5s ease-in-out infinite}
.dove-fly{animation:fly 1.1s ease-in forwards}
.hint-pill{position:absolute;top:calc(env(safe-area-inset-top) + 14px);left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:18px;background:#2b1708cc;color:#ffe2a8;font-size:13px;z-index:8;transition:opacity 1s;pointer-events:none;white-space:nowrap;border:1px solid #e5b84d66}
.room-top{position:absolute;top:calc(env(safe-area-inset-top) + 8px);inset-inline:10px;z-index:7;display:flex;flex-direction:column;gap:6px;direction:rtl;pointer-events:none}
.room-top>*{pointer-events:auto}
.room-bottom{position:absolute;bottom:10px;inset-inline:10px;z-index:7;direction:rtl;display:flex;flex-direction:column;gap:6px;max-height:45%;overflow:auto}
@keyframes glowp{0%,100%{opacity:.75}50%{opacity:1}}
@keyframes knockp{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.06)}}
@keyframes flick{from{transform:scale(1,.92) skewX(-2deg)}to{transform:scale(1.04,1.08) skewX(2deg)}}
@keyframes swayk{0%,100%{transform:skewX(0)}50%{transform:skewX(2.2deg)}}
@keyframes steam{0%,100%{transform:translateY(0);opacity:.2}50%{transform:translateY(-8px);opacity:.75}}
@keyframes tilt{0%,35%,100%{transform:rotate(0)}45%,60%{transform:rotate(-14deg)}75%,85%{transform:rotate(8deg)}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(var(--v)*-8))}}
@keyframes rise2{to{transform:translateY(-180px);opacity:0}}
@keyframes fly{0%{transform:translate(0,0) scale(1)}30%{transform:translate(calc(var(--u)*-20),calc(var(--v)*-60)) scale(1.1) rotate(-8deg)}100%{transform:translate(calc(var(--u)*-420),calc(var(--v)*-420)) scale(.3) rotate(-18deg);opacity:0}}
`;
document.head.append(homeCss);

let entered = false;

function roomLayout(host, state){
  const vw = host.clientWidth, H = host.clientHeight, W = Math.max(vw, H * RW / RH);
  const maxX = Math.max(0, W - vw), K = .93, bgW = vw + maxX * K;
  state.vw = vw; state.maxX = maxX; state.K = K;
  state.fg.style.width = W + "px"; state.bg.style.width = bgW + "px";
  [[state.fg, W], [state.bg, bgW]].forEach(([l, w]) => { l.style.setProperty("--u", (w / RW) + "px"); l.style.setProperty("--v", (H / RH) + "px"); });
  state.x = Math.min(Math.max(state.x, 0), maxX);
  state.apply();
}

function mountRoom(host){
  const bg = el("div","layer"), fg = el("div","layer");
  bg.innerHTML = roomBg(); fg.innerHTML = roomFg();
  const state = {bg, fg, x: null, apply(){ fg.style.transform = `translate3d(${-this.x}px,0,0)`; bg.style.transform = `translate3d(${-this.x * this.K}px,0,0)`; }};
  host.append(bg, fg, el("div","vign"));
  const u = n => `calc(var(--u)*${n})`, v = n => `calc(var(--v)*${n})`;
  const box = (layer, x1, y1, x2, y2, cls, css = "") => { const d = el("div", cls); d.style.cssText = `left:${u(x1)};top:${v(y1)};width:${u(x2-x1)};height:${v(y2-y1)};${css}`; layer.append(d); return d; };
  const hot = (layer, x1, y1, x2, y2, label, go, id) => {
    const b = el("button","hot"); b.style.cssText = `left:${u(x1)};top:${v(y1)};width:${u(x2-x1)};height:${v(y2-y1)}`;
    if (id) b.id = id;
    b.setAttribute("aria-label", label); b.append(el("span","tag",label));
    if (go) b.onclick = ()=>go(b); else b.style.pointerEvents = "none";
    layer.append(b); return b;
  };
  const female = me.gender==="female";

  // مواقع الأقسام: كل قسم قطعة من الغرفة
  hot(bg, 40, 240, 220, 470, t("settings"), showSettings);
  hot(bg, 970, 170, 1410, 620, t("memories"), showMemories);
  hot(bg, 1440, 226, 1610, 500, t("occ"), showOccasions);
  const dove = hot(bg, 1620, 190, 1930, 680, t("nudges"), b => {
    const d = bg.querySelector(".dove-box"); if (d) d.classList.add("dove-fly");
    if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(showNudges, 900);
  });
  hot(bg, 1980, 340, 2190, 880, t("draw"), showDraw);
  hot(bg, 2590, 170, 2830, 800, t("garden"), showGarden);
  hot(bg, 2840, 190, 3180, 520, t("gifts"), showGifts);
  hot(fg, 280, 590, 740, 920, t("upset"), showUpset);
  if (female) hot(fg, 810, 740, 950, 910, t("mood"), showMood);
  hot(fg, 1000, 570, 1740, 900, t("chat"), showChat);
  hot(fg, 1750, 740, 2040, 910, t("games"), showGames);
  hot(fg, 2050, 730, 2250, 910, t("letters"), showLetters);
  const petHot = hot(fg, 2280, 600, 2560, 940, t("pet"), showPet);
  hot(fg, 2850, 690, 3010, 915, t("loc_t"), b => sendLocation(b));

  // الحمامة والرسالة
  const dv = box(bg, 1735, 478, 1865, 648, "ov dove-box"); dv.innerHTML = DOVE;
  const lt = box(bg, 1655, 602, 1750, 650, "ov"); lt.innerHTML = LETTER;

  // لوحة العدادات
  const plaques = {};
  [["msgs"], ["words"], ["emojis"], ["gifts"], ["hours"], ["days"]].forEach(([k], i) => {
    const p = box(bg, 650 + (i % 2) * 112, 204 + (i / 2 | 0) * 118, 650 + (i % 2) * 112 + 104, 204 + (i / 2 | 0) * 118 + 106, "plaque");
    plaques[k] = el("b","","·"); p.append(plaques[k], el("small","",t(k)));
  });

  // رف الهدايا
  const slots = [[2870,238],[2970,238],[3070,238],[2870,398],[2970,398],[3070,398]];
  const shelf = rows => rows.slice(0, 6).forEach((g, i) => {
    const [x, y] = slots[i], s = box(bg, x, y, x + 84, y + 80, "shelf-item");
    if (isWord(g.kind)) s.textContent = "📜"; else s.append(giftView(g.kind));
  });

  // الحيوان الأليف قرب المدفأة
  rpc("pet_get").then(p => {
    if (!petHot.isConnected) return;
    if (p && p.kind){
      if (p.kind === "fish"){
        const tk = box(fg, 2330, 700, 2490, 890, "tank");
        for (let i = 0; i < 5; i++){ const b = el("i"); b.style.left = 10 + i * 18 + "%"; b.style.animationDelay = i * .7 + "s"; tk.append(b); }
        const f = box(fg, 2370, 770, 2450, 840, "ov pet-bob"); f.style.fontSize = u(70); f.textContent = "🐠";
      } else {
        const a = box(fg, 2350, 730, 2470, 860, "ov pet-bob"); a.style.fontSize = u(110); a.style.lineHeight = "1"; a.textContent = PET_KINDS[p.kind] || "🐾";
        if (p.sleep_until){ const z = box(fg, 2440, 690, 2520, 740, "ov"); z.style.fontSize = u(44); z.textContent = "💤"; }
      }
    } else {
      const a = box(fg, 2350, 790, 2470, 900, "ov"); a.style.fontSize = u(96); a.textContent = "🧺";
    }
  }).catch(()=>{});

  // معلومات حيّة
  rpc("couple_stats").then(r => { plaques.msgs.textContent = r.messages; plaques.words.textContent = r.words; plaques.emojis.textContent = r.emojis; plaques.hours.textContent = r.hours || 0; }).catch(()=>{});
  const since = new Date(couple.since);
  plaques.days.textContent = Math.max(0, Math.round((new Date().setHours(12,0,0,0) - new Date(since).setHours(12,0,0,0)) / 86400000));
  api("/rest/v1/gifts?select=kind,featured,recipient&limit=1000").then(rows => {
    plaques.gifts.textContent = rows.length;
    const mine = rows.filter(g => g.recipient===session.uid).sort((a, b) => (b.featured|0) - (a.featured|0));
    shelf(mine);
  }).catch(()=>{});

  // السحب مع قصور ذاتي
  let down = false, sx = 0, px = 0, lastX = 0, vel = 0, moved = 0, raf = 0;
  state.showHint = ()=>{ const hint = el("div","hint-pill", t("drag_hint")); host.parentElement.append(hint); setTimeout(()=>{ hint.style.opacity = 0; setTimeout(()=>hint.remove(), 1200); }, 4000); };
  host.addEventListener("pointerdown", e => { down = true; sx = lastX = e.clientX; px = state.x; vel = 0; moved = 0; cancelAnimationFrame(raf); host.style.cursor = "grabbing"; });
  host.addEventListener("pointermove", e => {
    if (!down) return;
    moved = Math.max(moved, Math.abs(e.clientX - sx));
    vel = e.clientX - lastX; lastX = e.clientX;
    state.x = Math.min(Math.max(px - (e.clientX - sx), 0), state.maxX); state.apply();
  });
  const up = ()=>{
    if (!down) return; down = false; host.style.cursor = "grab";
    const glide = ()=>{ if (Math.abs(vel) < .4) return; state.x = Math.min(Math.max(state.x - vel, 0), state.maxX); vel *= .94; state.apply(); raf = requestAnimationFrame(glide); };
    glide();
  };
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.addEventListener("click", e => { if (moved > 8){ e.stopPropagation(); e.preventDefault(); } }, true);
  const resize = ()=>{ if (!host.isConnected) return window.removeEventListener("resize", resize); roomLayout(host, state); };
  window.addEventListener("resize", resize);
  const mid = (1370 / RW);
  const place = ()=>{ roomLayout(host, Object.assign(state, {x: 0})); const W = state.fg.offsetWidth; state.x = Math.min(Math.max(W * mid - state.vw / 2, 0), state.maxX); state.apply(); };
  place();
  return state;
}

function doorScene(onOpen){
  const s = el("div","door-scene");
  let svg = doorSvg();
  const f = couple.partner_name;
  const date = new Date(couple.since).toLocaleDateString(lang, {year:"numeric", month:"short", day:"numeric"});
  const size = f.length > 9 ? 9 : f.length > 6 ? 11 : 13;
  svg = svg.replace("</svg>", `
    <foreignObject x="160" y="424" width="80" height="34"><div xmlns="http://www.w3.org/1999/xhtml" style="width:80px;height:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#4a2a0c;font-family:inherit;line-height:1.15;text-align:center;overflow:hidden"><b style="font-size:${size}px">${f.replace(/[<>&]/g, "")}</b><span style="font-size:7px;opacity:.85">${date}</span></div></foreignObject>
    <foreignObject id="sillflower" x="32" y="350" width="52" height="54"><div xmlns="http://www.w3.org/1999/xhtml" style="width:52px;height:54px;font-size:44px;display:flex;align-items:flex-end;justify-content:center"></div></foreignObject>
    <foreignObject id="potflower" x="43" y="634" width="52" height="54"><div xmlns="http://www.w3.org/1999/xhtml" style="width:52px;height:54px;font-size:44px;display:flex;align-items:flex-end;justify-content:center"></div></foreignObject></svg>`);
  s.innerHTML = svg;
  s.append(el("div","knock", t("knock")));
  const sill = s.querySelector("#sillflower div"), pot = s.querySelector("#potflower div");
  const flower = id => { const sp = el("span"); sp.innerHTML = flowerIcon(id); sp.firstChild.setAttribute("width", "44"); sp.firstChild.setAttribute("height", "44"); return sp; };
  api("/rest/v1/gifts?select=kind,featured,recipient&limit=1000").then(rows => {
    const f = rows.find(g => g.featured && g.recipient===session.uid);
    if (f && !localStorage.getItem("hideGift")){ const v = giftView(f.kind); v.style.cssText = "display:flex;width:44px;height:44px;font-size:36px"; sill.append(v); }
    else sill.textContent = "🌱";
  }).catch(()=>{ sill.textContent = "🌱"; });
  rpc("garden_get").then(g => {
    const ids = g && g.harvested ? Object.keys(g.harvested) : [];
    if (ids.length) pot.append(flower(ids[ids.length - 1])); else pot.textContent = "🌱";
  }).catch(()=>{ pot.textContent = "🌱"; });
  s.onclick = ()=>{ if (s.classList.contains("open")) return; s.classList.add("open"); if (navigator.vibrate) navigator.vibrate([20, 40, 20]); onOpen(); };
  return s;
}

function showHome(){
  back = null;
  screen("", `<div class="scene" id="scene"><div class="room-top"><div id="upset"></div><div id="hint"></div></div><div class="room-bottom"><div id="perms"></div><div id="note"></div></div></div>`);
  document.querySelector("header").remove();
  app.className = "home3d";
  const scene = $("scene"), top = scene.querySelector(".room-top"), bottom = scene.querySelector(".room-bottom");
  scene.removeChild(top); scene.removeChild(bottom);
  beatNow();
  const shown = couple.since;
  rpc("my_couple").then(c => { if (c && couple && c.id===couple.id && c.since!==shown && $("scene")){ couple = c; showHome(); } }).catch(()=>{});
  const room = el("div","room"); scene.append(room);
  const roomState = mountRoom(room);
  if (entered) roomState.showHint();
  scene.append(top, bottom);
  const female = me.gender==="female", hint = $("hint");
  if (!entered){
    const flash = el("div","flash");
    const door = doorScene(()=>{
      setTimeout(()=>flash.classList.add("on"), 1000);
      setTimeout(()=>{ door.classList.add("gone"); flash.classList.remove("on"); setTimeout(()=>{ door.remove(); flash.remove(); }, 600); entered = true; roomState.showHint(); }, 1500);
    });
    scene.append(door, flash);
    top.style.display = "none"; bottom.style.display = "none";
    const reveal = setInterval(()=>{ if (entered || !scene.isConnected){ clearInterval(reveal); top.style.display = bottom.style.display = ""; } }, 300);
  }
  const card = permsCard();
  if (card) $("perms").append(card);
  linkDevice().catch(()=>{});
  upsetInto($("upset")).catch(()=>{});
  if (!female){
    rpc("mood_phase", {p_today:todayIso(), p_partner:true}).then(phase => {
      if (!hint.isConnected || !FACE[phase]) return;
      const c = gauge(phase); c.prepend(el("div","",t("mood_p"))); c.append(el("p","",t("h_"+phase)));
      hint.append(c);
    }).catch(()=>{});
  }
}
