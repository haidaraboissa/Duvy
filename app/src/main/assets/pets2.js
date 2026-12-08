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
.pfx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pdirt{position:absolute;width:38px;height:22px;border-radius:52% 48% 55% 45%;background:radial-gradient(ellipse at 40% 35%,#a1887f,#6d4c41 70%);opacity:.9;rotate:var(--r);box-shadow:0 2px 3px #0003}
.pdirt::after{content:"";position:absolute;left:-10px;top:6px;width:12px;height:8px;border-radius:50%;background:#8d6e63}
.pdirt.algae{background:radial-gradient(ellipse at 40% 35%,#aed581,#689f38 70%);opacity:.75;animation:pfloat2 3s ease-in-out infinite alternate}
.pdirt.algae::after{background:#9ccc65}
.pfx.clean .pdirt{transition:opacity 1.4s ease .5s,transform 1.4s ease .5s;opacity:0;transform:translateX(70px) scale(.4)}
.ptool{position:absolute;bottom:10px;left:-15%;font-size:70px;line-height:1;animation:psweep 2.4s ease-in-out forwards,pwig .28s ease-in-out infinite alternate}
.ptool.sponge{bottom:35%}
.pfood{position:absolute;left:50%;bottom:20px;translate:-50% 0;font-size:76px;line-height:1;animation:pbite 2.2s steps(1,end) forwards}
.pfood.fall{bottom:auto;top:6%;animation:pfall 2.2s ease-in forwards}
.pbowl{position:absolute;left:50%;bottom:14px;translate:-50% 0;animation:pbowlin .3s ease-out}
.pbowl .pw{transform-origin:50% 0;animation:pdrink 2.2s linear forwards}
.pdrop{position:absolute;font-size:20px;animation:pdrip 1.2s ease-in forwards}
.pbub{position:absolute;bottom:12%;border-radius:50%;border:2px solid #ffffffcc;background:radial-gradient(circle at 30% 30%,#fff9,#bdeaff44);animation:pbubup 2.6s ease-in forwards}
.pz{position:absolute;font-weight:900;color:#7e57c2;text-shadow:0 1px 0 #fff;animation:pzz 2.6s ease-out forwards}
.psnd{position:absolute;padding:5px 11px;border-radius:14px;background:#fff;border:2px solid #ff8fb1;color:#4a1020;font-weight:800;font-size:15px;white-space:nowrap;direction:ltr;animation:psnd 1.8s ease-out forwards}
.psnd.note{background:none;border:0;font-size:26px;color:#7e57c2}
@keyframes psweep{from{left:-15%}to{left:100%}}
@keyframes pwig{from{rotate:-14deg}to{rotate:14deg}}
@keyframes pbite{0%{scale:1}25%{scale:.78}50%{scale:.52}75%{scale:.26}100%{scale:0}}
@keyframes pfall{0%{top:2%;opacity:1}70%{top:40%;opacity:1;scale:1}100%{top:46%;opacity:0;scale:.2}}
@keyframes pbowlin{from{transform:translateY(20px);opacity:0}}
@keyframes pdrink{from{transform:scaleY(1);opacity:1}to{transform:scaleY(.15);opacity:.5}}
@keyframes pdrip{from{translate:0 0;opacity:1}to{translate:0 36px;opacity:0}}
@keyframes pbubup{0%{translate:0 0;opacity:.9}100%{translate:var(--dx,0px) -260px;opacity:0}}
@keyframes pzz{0%{translate:0 0;scale:.5;opacity:0}20%{opacity:1}100%{translate:26px -70px;scale:1.2;opacity:0;rotate:12deg}}
@keyframes psnd{0%{translate:0 10px;scale:.6;opacity:0}15%{translate:0 0;scale:1;opacity:1}80%{opacity:1}100%{translate:0 -22px;opacity:0}}
@keyframes pfloat2{from{translate:0 -6px}to{translate:6px 8px}}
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
    const backFx = el("div","pfx"), front = el("div","pfx"); stage.insertBefore(backFx, wrap); stage.append(front);
    ["happy","smile","hungry","sad","sleepy"].forEach(s => { const p = new Image(); p.src = `pets/${kind}_${s}.webp`; });
    let st = "smile", asleep = false, cleaning = false, dirtNow = 0, nextZ = 0, nextSnd = Date.now() + 6000, override = null, wear = "", base = "smile", tilt = 0, lastTurn = 0, timer = null;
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
    const DIRT = [[10,14],[76,12],[28,6],[62,24],[44,8],[88,26]], SND = {cat:["Mew mew","Meow~"], dog:["Ho ho","Woof!"], bear:["Grrr~","Rawr!"], rabbit:["Pip pip","Pff pff"], bird:["♪ ♫","♫ ♪ ♫"]};
    const FOOD = {cat:"🐟", dog:"🦴", bear:"🐟", rabbit:"🥕", fish:"🦐", bird:"🌾"};
    const setDirt = n => {
      dirtNow = n; backFx.replaceChildren();
      for (let i = 0; i < n; i++){
        const d = el("i","pdirt"+(kind==="fish" ? " algae" : "")); d.style.left = DIRT[i][0]+"%";
        d.style.bottom = (kind==="fish" ? 40 + DIRT[i][1]*7 : DIRT[i][1]) + "px"; d.style.setProperty("--r", (i*37%30-15)+"deg"); backFx.append(d);
      }
    };
    const head = ()=>{ const m = meta[override || base] || meta.smile; return {x: stage.clientWidth/2 + (m[3]-.5)*W, y: 22 + (1-m[2])*H, w: m[4]*W}; };
    const spawn = (cls, text, x, y, ms, css)=>{ const n = el("span", cls, text); n.style.left = x+"px"; n.style.bottom = y+"px"; if (css) Object.assign(n.style, css); front.append(n); setTimeout(()=>n.remove(), ms); return n; };
    const speak = ()=>{
      const h = head();
      if (kind==="fish"){ for (let i=0;i<5;i++){ const s = 8+Math.random()*12; setTimeout(()=>spawn("pbub","",h.x+(Math.random()-.5)*30,h.y-h.w*.5,2700,{width:s+"px",height:s+"px","--dx":(Math.random()*40-20)+"px"}), i*160); } return; }
      const a = SND[kind]; spawn("psnd"+(kind==="bird" ? " note" : ""), a[Math.floor(Math.random()*a.length)], h.x + h.w*.15, h.y - 6, 1900);
    };
    const pending = {dirt: 0};
    const flash = (state, ms, cls)=>{
      override = state; wrap.classList.add(cls); draw();
      clearTimeout(flash.t); flash.t = setTimeout(()=>{ override = null; wrap.classList.remove("jump","chew"); draw(); }, ms);
    };
    const loop = ()=>{
      if (!wrap.isConnected){ clearInterval(timer); return; }
      const now = Date.now();
      if (asleep && now > nextZ){ nextZ = now + 1100; const h = head(), n = spawn("pz", ["Z","z","Z"][Math.floor(now/1100)%3], h.x + h.w*.2, h.y - 14, 2700, {fontSize:(16+Math.random()*10)+"px"}); }
      if (!asleep && !override && now > nextSnd){ nextSnd = now + 9000 + Math.random()*8000; speak(); }
      if (tilt && Date.now() - lastTurn > 90){ tilt *= .9; if (Math.abs(tilt) < .01) tilt = 0; }
      body.style.transform = tilt ? `perspective(520px) rotateY(${tilt*38}deg)` : "";
    };
    draw();
    timer = setInterval(loop, 33);
    return {
      turn(dx){ tilt = Math.max(-1, Math.min(1, tilt + dx)); lastTurn = Date.now(); },
      cheer(){ flash("happy", 1800, "jump"); speak(); },
      eat(){
        flash("happy", 2300, "chew");
        const f = el("i","pfood"+(kind==="fish" ? " fall" : ""), FOOD[kind]); front.append(f); setTimeout(()=>f.remove(), 2300);
      },
      drink(){
        if (kind==="fish"){ flash("happy", 2300, "chew"); for (let i=0;i<14;i++) setTimeout(()=>{ const s = 6+Math.random()*12; spawn("pbub","",stage.clientWidth*(.3+Math.random()*.4),22,2700,{width:s+"px",height:s+"px","--dx":(Math.random()*50-25)+"px"}); }, i*120); return; }
        flash("happy", 2300, "chew");
        const b = el("div","pbowl"); b.innerHTML = '<svg viewBox="0 0 80 40" width="120"><ellipse class="pw" cx="40" cy="14" rx="30" ry="6" fill="#4fc3f7"/><path d="M6 14h68a34 30 0 0 1-68 0z" fill="#f48fb1" stroke="#c2185b" stroke-width="2.5"/><ellipse cx="40" cy="14" rx="34" ry="5" fill="none" stroke="#c2185b" stroke-width="2.5"/><ellipse class="pw" cx="40" cy="14" rx="29" ry="4.500" fill="#4fc3f7"/></svg>';
        front.append(b); const h = head();
        for (let i=0;i<4;i++) setTimeout(()=>spawn("pdrop","💧",h.x+(Math.random()-.3)*40,h.y-h.w*.5,1300), 400+i*380);
        setTimeout(()=>b.remove(), 2300);
      },
      clean(){
        cleaning = true; flash("happy", 2400, "jump");
        const tool = el("i","ptool"+(kind==="fish" ? " sponge" : ""), kind==="fish" ? "🧽" : "🧹"); front.append(tool);
        backFx.classList.add("clean");
        setTimeout(()=>{ tool.remove(); cleaning = false; backFx.classList.remove("clean"); setDirt(pending.dirt); }, 2600);
      },
      set(o){
        asleep = !!o.asleep;
        if (o.dirt !== undefined){ pending.dirt = o.dirt; if (!cleaning && o.dirt !== dirtNow) setDirt(o.dirt); }
        base = o.asleep ? "sleepy" : o.hungry ? "hungry" : o.sad ? "sad" : o.happy ? "happy" : "smile";
        wear = o.wear || "";
        wrap.classList.toggle("asleep", !!o.asleep);
        wrap.style.scale = String(o.age || 1);
        draw();
      }
    };
  }
};
