// 0.19: الحيوانات بصور الأنمي المتحركة (بدل المجسّم المرسوم بالكود)
const PET_CSS = `
.stage.room{background:radial-gradient(ellipse 60% 14% at 50% 90%,#c9b8e8aa,transparent 70%),linear-gradient(#e6f0ff 0%,#f8eafa 60%,#ffeef3 100%)}
.stage.sea{background:radial-gradient(ellipse 60% 12% at 50% 92%,#ffffff66,transparent 70%),linear-gradient(#d6f6ff,#8fd6f0 55%,#4fb2de 100%)}
.stage{height:370px;touch-action:none}
.pwrap{position:absolute;left:50%;bottom:22px;transform-origin:50% 100%;margin-left:0;translate:-50% 0}
.pbody{position:relative;width:100%;height:100%;transform-origin:50% 100%;transition:transform .12s ease-out}
.pinner{position:relative;width:100%;height:100%;transform-origin:50% 100%;animation:pbreathe 3.200s ease-in-out infinite}
.psp{display:block;width:100%;height:100%;object-fit:contain;object-position:50% 100%;pointer-events:none;user-select:none;-webkit-user-drag:none;border-radius:0;box-shadow:none;border:0;background:none;filter:drop-shadow(0 4px 6px #0002)}
.pshadow{position:absolute;left:12%;right:12%;bottom:-6px;height:16px;border-radius:50%;background:radial-gradient(#0003,transparent 70%);animation:pshadow 3.200s ease-in-out infinite}
.pwrap.asleep .pinner{animation-duration:5.500s}
.pwrap.fish{animation:pfloat 3.600s ease-in-out infinite}
.pwrap.fish .pinner{animation:psway 2.800s ease-in-out infinite alternate}
.pwrap.jump .pinner{animation:pjump .7s ease-out 2}
.pwrap.chew .pinner{animation:pchew .35s ease-in-out infinite}
.pacc{position:absolute;inset:0;pointer-events:none}.pacc svg{position:absolute;overflow:visible;filter:drop-shadow(0 2px 2px #0003)}
@keyframes pbreathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,1.04)}}
@keyframes pshadow{0%,100%{transform:scaleX(1);opacity:.8}50%{transform:scaleX(.96);opacity:.65}}
@keyframes pfloat{0%,100%{translate:-50% 0}50%{translate:-50% -16px}}
@keyframes psway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes pjump{0%{transform:translateY(0) scale(1.04,.94)}45%{transform:translateY(-34px) scale(.97,1.05)}100%{transform:translateY(0) scale(1)}}
@keyframes pchew{0%,100%{transform:scale(1)}50%{transform:scale(1.04,.95) translateY(2px)}}
@media (prefers-reduced-motion:reduce){.pwrap *,.pwrap{animation:none!important}}
`;
(()=>{ const st = document.createElement("style"); st.textContent = PET_CSS; document.head.append(st); })();

const PET_ACC = {
  bow:(w)=>`<svg viewBox="0 0 60 40" width="${w}" height="${w*.67}"><path d="M30 20L6 4Q0 20 6 36z" fill="#ff6fa5" stroke="#c2185b" stroke-width="2"/><path d="M30 20L54 4Q60 20 54 36z" fill="#ff6fa5" stroke="#c2185b" stroke-width="2"/><circle cx="30" cy="20" r="6" fill="#ff9ec4" stroke="#c2185b" stroke-width="2"/></svg>`,
  hat:(w)=>`<svg viewBox="0 0 50 60" width="${w}" height="${w*1.2}"><path d="M25 4L5 56h40z" fill="#7e57c2" stroke="#4527a0" stroke-width="2"/><path d="M15 36l24 6M12 46l28 7" stroke="#ffd54f" stroke-width="4" stroke-linecap="round"/><circle cx="25" cy="5" r="5" fill="#ff7aa8"/></svg>`,
  glasses:(w)=>`<svg viewBox="0 0 80 30" width="${w}" height="${w*.375}"><circle cx="21" cy="15" r="13" fill="#6ec6ff55" stroke="#263238" stroke-width="3.500"/><circle cx="59" cy="15" r="13" fill="#6ec6ff55" stroke="#263238" stroke-width="3.500"/><path d="M34 14q6-5 12 0" stroke="#263238" stroke-width="3.500" fill="none"/></svg>`,
  crown:(w)=>`<svg viewBox="0 0 60 44" width="${w}" height="${w*.73}"><path d="M4 40L2 10l14 12 14-18 14 18 14-12-2 30z" fill="#ffca28" stroke="#b8860b" stroke-width="2.500"/><circle cx="30" cy="30" r="4" fill="#e53935"/><circle cx="14" cy="32" r="3" fill="#42a5f5"/><circle cx="46" cy="32" r="3" fill="#66bb6a"/></svg>`
};

const PETSPR = {
  create(stage, kind){
    const meta = typeof PET_META!=="undefined" && PET_META[kind];
    if (!meta) return null;
    const H = 290, W = Math.round(H * meta.ar);
    const wrap = el("div","pwrap"+(kind==="fish" ? " fish" : "")); wrap.style.width = W+"px"; wrap.style.height = H+"px";
    const body = el("div","pbody"), inner = el("div","pinner"), img = el("img","psp"), acc = el("div","pacc");
    img.alt = ""; img.draggable = false;
    inner.append(img, acc); body.append(inner); wrap.append(el("i","pshadow"), body); stage.append(wrap);
    ["happy","smile","hungry","sad","sleepy"].forEach(s => { const p = new Image(); p.src = `pets/${kind}_${s}.webp`; });
    let st = "smile", override = null, wear = "", base = "smile", tilt = 0, lastTurn = 0, timer = null;
    const draw = ()=>{
      const s = override || base;
      if (s !== st || !img.src){ st = s; img.src = `pets/${kind}_${s}.webp`; }
      const m = meta[s]; acc.replaceChildren();
      if (!wear || !m) return;
      const hx = m[3]*W, hy = m[2]*H, hw = m[4]*W, put = (html, cx, bottom)=>{
        const holder = el("span"); holder.innerHTML = html; const svg = holder.firstChild;
        svg.style.left = "0"; svg.style.top = "0"; acc.append(svg);
        const w = +svg.getAttribute("width"), h = +svg.getAttribute("height");
        svg.style.left = (cx - w/2) + "px"; svg.style.top = (bottom - h) + "px";
      };
      if (wear==="hat") put(PET_ACC.hat(hw*.46), hx, hy + 10);
      else if (wear==="crown") put(PET_ACC.crown(hw*.52), hx, hy + 10);
      else if (wear==="bow") put(PET_ACC.bow(hw*.38), hx + hw*.26, hy + 12);
      else if (wear==="glasses" && s!=="sleepy") put(PET_ACC.glasses(hw*.82), hx, hy + hw*.58);
    };
    const flash = (state, ms, cls)=>{
      override = state; wrap.classList.add(cls); draw();
      clearTimeout(flash.t); flash.t = setTimeout(()=>{ override = null; wrap.classList.remove("jump","chew"); draw(); }, ms);
    };
    const loop = ()=>{
      if (!wrap.isConnected){ clearInterval(timer); return; }
      if (tilt && Date.now() - lastTurn > 90){ tilt *= .9; if (Math.abs(tilt) < .01) tilt = 0; }
      body.style.transform = tilt ? `perspective(520px) rotateY(${tilt*38}deg)` : "";
    };
    timer = setInterval(loop, 33);
    return {
      turn(dx){ tilt = Math.max(-1, Math.min(1, tilt + dx)); lastTurn = Date.now(); },
      cheer(){ flash("happy", 1800, "jump"); },
      eat(){ flash("happy", 2300, "chew"); },
      set(o){
        base = o.asleep ? "sleepy" : o.hungry ? "hungry" : o.sad ? "sad" : o.happy ? "happy" : "smile";
        wear = o.wear || "";
        wrap.classList.toggle("asleep", !!o.asleep);
        wrap.style.scale = String(o.age || 1);
        draw();
      }
    };
  }
};
