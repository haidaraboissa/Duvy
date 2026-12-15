// 0.50: هدايا متحركة بطابع الأنمي (Duvy+). تظهر ملء الشاشة عند الإرسال والاستلام.
const FX_KINDS = ["fx_fire","fx_roses","fx_hearts","fx_stars","fx_tree"];
const isPaidGift = k => k==="crown" || k==="gem" || FX_KINDS.includes(k);
Object.assign(GIFTS, {fx_fire:"🎆", fx_roses:"🌹", fx_hearts:"💞", fx_stars:"🌠", fx_tree:"🎄"});
GIFT_FRAME_OF.night.push(...FX_KINDS);
Object.assign(T.ar, {gk_fx_fire:"ألعاب نارية", gk_fx_roses:"مطر ورد", gk_fx_hearts:"قلوب مضيئة", gk_fx_stars:"سماء نجوم", gk_fx_tree:"شجرة عيد الميلاد", fx_tap:"اضغط لإعادة الهدية ✨"});
Object.assign(T.en, {gk_fx_fire:"Fireworks", gk_fx_roses:"Rose rain", gk_fx_hearts:"Glowing hearts", gk_fx_stars:"Starry sky", gk_fx_tree:"Christmas tree", fx_tap:"Tap to replay ✨"});

const FX_BG = {fx_fire:"linear-gradient(#0a0a2e,#2b1b6b 60%,#8a3a8f 88%,#ff9a7a)", fx_roses:"linear-gradient(#ffd9e6,#ffb3cf 55%,#d65a8c)",
  fx_hearts:"linear-gradient(#3a1456,#a02d7d 60%,#ff7aa8)", fx_stars:"linear-gradient(#050a28,#1c2a6b 55%,#6b4aa8 90%,#f4a6c8)", fx_tree:"linear-gradient(#08123a,#1b2a66 65%,#3a4f9a)"};
const FX_SVG = "http://www.w3.org/2000/svg";
let fxRaf = 0, fxTimers = [];

function fxDefs(){
  if (document.getElementById("fx-rose-defs")) return;
  const d = document.createElement("div"); d.id = "fx-rose-defs"; d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML = `<svg width="0" height="0"><defs>
 <radialGradient id="rg1" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#ff5a78"/><stop offset=".7" stop-color="#d11c4a"/><stop offset="1" stop-color="#8d0f33"/></radialGradient>
 <radialGradient id="rg2" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#ff7d93"/><stop offset="1" stop-color="#e02755"/></radialGradient>
 <symbol id="rose" viewBox="0 0 100 100">
  <g fill="url(#rg1)" stroke="#6e0b28" stroke-width="1.2" stroke-linejoin="round">
   <path d="M50 52C18 46 8 14 50 6c42 8 32 40 0 46z"/><path d="M50 52C18 46 8 14 50 6c42 8 32 40 0 46z" transform="rotate(72 50 50)"/><path d="M50 52C18 46 8 14 50 6c42 8 32 40 0 46z" transform="rotate(144 50 50)"/><path d="M50 52C18 46 8 14 50 6c42 8 32 40 0 46z" transform="rotate(216 50 50)"/><path d="M50 52C18 46 8 14 50 6c42 8 32 40 0 46z" transform="rotate(288 50 50)"/></g>
  <g fill="url(#rg2)" stroke="#8d0f33" stroke-width="1" stroke-linejoin="round" transform="rotate(36 50 50)">
   <path d="M50 52C28 48 22 26 50 19c28 7 22 29 0 33z"/><path d="M50 52C28 48 22 26 50 19c28 7 22 29 0 33z" transform="rotate(90 50 50)"/><path d="M50 52C28 48 22 26 50 19c28 7 22 29 0 33z" transform="rotate(180 50 50)"/><path d="M50 52C28 48 22 26 50 19c28 7 22 29 0 33z" transform="rotate(270 50 50)"/></g>
  <g fill="none" stroke="#7a0c2c" stroke-width="1.4" stroke-linecap="round"><path d="M50 50c-9-1-12-9-6-14 8-5 17 2 14 11-3 8-14 9-19 2"/><path d="M44 50c2 3 7 3 9 0"/></g>
  <g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"><path d="M30 20c4-5 10-8 16-9"/><path d="M70 22c-3-4-7-6-11-7"/><path d="M20 44c-2-6 0-12 3-16"/></g>
 </symbol>
 <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf7a"/><stop offset="1" stop-color="#157a4a"/></linearGradient>
 <radialGradient id="sg"><stop offset="0" stop-color="#fff7c2"/><stop offset="1" stop-color="#ffd23f"/></radialGradient></defs></svg>`;
  document.body.append(d);
  document.head.append(Object.assign(document.createElement("style"), {textContent:
`#fx-layer{position:fixed;inset:0;z-index:99999;opacity:0;transition:opacity .35s;overflow:hidden}
#fx-layer.on{opacity:1}html #fx-layer canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;background:transparent;border:0;border-radius:0;box-shadow:none;margin:0;display:block}
#fx-layer .xr{position:absolute;top:-80px;filter:drop-shadow(0 2px 6px #0006)}
#fx-layer svg.tr{position:absolute;left:50%;top:50%;width:min(80vw,340px);transform:translate(-50%,-50%)}
#fx-layer .tw{animation:fxtw 1.3s infinite alternate ease-in-out}#fx-layer .pu{transform-origin:100px 26px;animation:fxpu 1.6s infinite alternate ease-in-out}
@keyframes fxtw{from{opacity:.35}to{opacity:1}}@keyframes fxpu{to{transform:scale(1.18)}}
#fx-layer small{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom,0px));left:0;right:0;text-align:center;color:#fff;opacity:.8}
@media (prefers-reduced-motion:reduce){#fx-layer .tw,#fx-layer .pu{animation:none}}`}));
}
function fxStop(){
  cancelAnimationFrame(fxRaf); fxTimers.forEach(clearTimeout); fxTimers = [];
  const l = document.getElementById("fx-layer"); if (!l) return;
  l.classList.remove("on"); setTimeout(()=>l.remove(), 380);
}
function fxCanvas(l){
  const cv = document.createElement("canvas"); l.prepend(cv);
  const r = l.getBoundingClientRect(), d = devicePixelRatio||1; cv.width = r.width*d; cv.height = r.height*d;
  const c = cv.getContext("2d"); c.scale(d,d); return {c, w:r.width, h:r.height};
}
function fxRun(l, dur, step){
  const {c,w,h} = fxCanvas(l), t0 = performance.now(), P = [];
  (function f(now){ const e = now - t0; c.clearRect(0,0,w,h); step(c,w,h,e,P); if (e < dur) fxRaf = requestAnimationFrame(f); else fxStop(); })(t0);
}
function fxSpark(c,x,y,s,col="#fff",a=1){ c.save(); c.globalAlpha=a; c.fillStyle=col; c.shadowColor=col; c.shadowBlur=s; c.translate(x,y); c.beginPath();
  for(let i=0;i<4;i++){ c.rotate(Math.PI/2); c.moveTo(0,-s); c.quadraticCurveTo(s*.12,-s*.12,s,0); c.quadraticCurveTo(s*.12,s*.12,0,s); } c.fill(); c.restore(); }
function fxHeart(c,x,y,s){ c.beginPath(); c.moveTo(x,y+s*.35); c.bezierCurveTo(x-s*1.1,y-s*.4,x-s*.5,y-s*1.1,x,y-s*.45); c.bezierCurveTo(x+s*.5,y-s*1.1,x+s*1.1,y-s*.4,x,y+s*.35); }

function playFx(kind){
  if (!FX_KINDS.includes(kind)) return;
  try { fxStop(); document.getElementById("fx-layer")?.remove(); fxDefs(); } catch(e){ return; }
  const l = document.createElement("div"); l.id = "fx-layer"; l.style.background = FX_BG[kind]; document.body.append(l);
  l.onclick = fxStop; requestAnimationFrame(()=>l.classList.add("on"));
  const dur = {fx_fire:7000, fx_roses:7000, fx_hearts:6500, fx_stars:7500, fx_tree:8000}[kind];
  if (matchMedia("(prefers-reduced-motion:reduce)").matches){ fxTimers.push(setTimeout(fxStop, 1800)); return; }
  ({fx_fire:fxFire, fx_roses:fxRoses, fx_hearts:fxHearts, fx_stars:fxStars, fx_tree:fxTree})[kind](l, dur);
}
function fxFire(l,dur){ let nx = 200; const cols=[[340,100,70],[190,100,70],[48,100,65],[280,90,72]];
  const bokeh = [...Array(14)].map(()=>[Math.random(),Math.random(),3+Math.random()*7]);
  fxRun(l,dur,(c,w,h,e,P)=>{
    c.globalCompositeOperation="lighter"; bokeh.forEach((b,i)=>{ c.globalAlpha=.08+.08*Math.sin(e/700+i); c.fillStyle="#ffd1f0"; c.beginPath(); c.arc(b[0]*w,b[1]*h*.9,b[2],0,6.3); c.fill(); }); c.globalAlpha=1;
    if (e>nx && e<5400){ nx=e+750; const x=w*(.2+Math.random()*.6), y=h*(.2+Math.random()*.25); P.push({k:"r",x:x+(Math.random()-.5)*20,y:h,ty:y,tx:x,col:cols[P.length%4]}); }
    for (const p of P.slice()){
      if (p.k==="r"){ p.y-=(p.y-p.ty)*.08+2.5; p.x+=(p.tx-p.x)*.05; c.strokeStyle="#ffe9c9"; c.lineWidth=2; c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(p.x,p.y+16); c.stroke();
        if (p.y-p.ty<3){ P.splice(P.indexOf(p),1); for(let i=0;i<70;i++){ const a=i/70*6.283, v=(i%2?1.5:2.6)*(.8+Math.random()*.3); P.push({k:"s",x:p.x,y:p.y,px:p.x,py:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,col:p.col}); } P.push({k:"f",x:p.x,y:p.y,l:1,col:p.col}); } }
      else if (p.k==="f"){ p.l-=.045; if (p.l<=0) P.splice(P.indexOf(p),1); else fxSpark(c,p.x,p.y,34*p.l+8,`hsl(${p.col[0]},${p.col[1]}%,85%)`,p.l); }
      else { p.px=p.x; p.py=p.y; p.x+=p.vx; p.y+=p.vy; p.vx*=.965; p.vy=p.vy*.965+.03; p.l-=.012; if (p.l<=0){ P.splice(P.indexOf(p),1); continue; }
        c.strokeStyle=`hsla(${p.col[0]},${p.col[1]}%,${p.col[2]}%,${p.l})`; c.lineWidth=2.2*p.l+.4; c.lineCap="round"; c.beginPath(); c.moveTo(p.px,p.py); c.lineTo(p.x,p.y); c.stroke();
        if (Math.random()<.03) fxSpark(c,p.x,p.y,5,"#fff",p.l); } }
    c.globalCompositeOperation="source-over"; });
}
function fxRoses(l,dur){
  const w = l.clientWidth;
  for (let i=0;i<10;i++){
    const s = document.createElementNS(FX_SVG,"svg"); s.setAttribute("class","xr"); s.setAttribute("viewBox","0 0 100 100"); s.innerHTML='<use href="#rose"/>';
    const sz = 34+Math.random()*34; s.style.width = s.style.height = sz+"px"; s.style.left = Math.random()*(w-sz)+"px"; l.append(s);
    const rot=(Math.random()<.5?-1:1)*(120+Math.random()*240), dx=(Math.random()-.5)*60;
    s.animate([{transform:"translate(0,0) rotate(0)",opacity:0},{opacity:1,offset:.08},{transform:`translate(${dx}px,${innerHeight+160}px) rotate(${rot}deg)`,opacity:1}],
      {duration:3800+Math.random()*1800,delay:i*380,easing:"cubic-bezier(.3,.1,.6,1)",fill:"backwards"});
  }
  fxRun(l,dur,(c,w,h,e,P)=>{
    if (e<5200 && Math.random()<.35) P.push({x:Math.random()*w,y:-8,s:4+Math.random()*4,vy:.7+Math.random()*.8,ph:Math.random()*6,r:Math.random()*6,vr:(Math.random()-.5)*.1});
    P.forEach(p=>{ p.y+=p.vy; p.ph+=.04; p.x+=Math.sin(p.ph)*.9; p.r+=p.vr; c.save(); c.translate(p.x,p.y); c.rotate(p.r); const g=c.createLinearGradient(-p.s,0,p.s,0); g.addColorStop(0,"#ffc1d6"); g.addColorStop(1,"#ff7aa6"); c.fillStyle=g;
      c.beginPath(); c.moveTo(0,-p.s); c.bezierCurveTo(p.s,-p.s*.6,p.s,p.s*.6,0,p.s); c.bezierCurveTo(-p.s*.5,p.s*.4,-p.s*.5,-p.s*.4,0,-p.s); c.fill(); c.restore(); });
    if (Math.random()<.12) fxSpark(c,Math.random()*w,Math.random()*h*.8,5+Math.random()*5,"#fff",.9); });
}
function fxHearts(l,dur){
  fxRun(l,dur,(c,w,h,e,P)=>{
    if (e<4500 && Math.random()<.16) P.push({x:w*(.1+Math.random()*.8),y:h+20,s:12+Math.random()*20,vy:.8+Math.random()*1.1,ph:Math.random()*6,hue:Math.random()<.5?340:310});
    for (const p of P){ p.y-=p.vy; p.ph+=.045; const x=p.x+Math.sin(p.ph)*12, a=Math.max(Math.min(p.y/(h*.4),1),0);
      c.save(); c.globalAlpha=a; c.shadowColor=`hsl(${p.hue},100%,70%)`; c.shadowBlur=18; const g=c.createRadialGradient(x-p.s*.3,p.y-p.s*.4,2,x,p.y,p.s*1.1); g.addColorStop(0,`hsl(${p.hue},100%,82%)`); g.addColorStop(1,`hsl(${p.hue},90%,52%)`);
      c.fillStyle=g; fxHeart(c,x,p.y,p.s); c.fill(); c.shadowBlur=0; c.fillStyle="#fff"; c.globalAlpha=a*.85; c.beginPath(); c.ellipse(x-p.s*.42,p.y-p.s*.5,p.s*.17,p.s*.1,-.6,0,6.3); c.fill(); c.restore();
      if (Math.random()<.1) fxSpark(c,x+(Math.random()-.5)*p.s*2,p.y+(Math.random()-.5)*p.s*2,4+Math.random()*3,"#fff",a); } });
}
function fxStars(l,dur){
  const S=[...Array(60)].map(()=>[Math.random(),Math.random()*.75,2+Math.random()*4,Math.random()*6]), sh=[];
  fxRun(l,dur,(c,w,h,e)=>{
    S.forEach(s=>fxSpark(c,s[0]*w,s[1]*h,s[2]*(.6+.4*Math.sin(e/400+s[3])),"#fff",.5+.5*Math.abs(Math.sin(e/600+s[3]))));
    const mx=w*.72, my=h*.2; c.save(); const g=c.createRadialGradient(mx,my,10,mx,my,60); g.addColorStop(0,"rgba(255,240,190,.6)"); g.addColorStop(1,"rgba(255,240,190,0)"); c.fillStyle=g; c.fillRect(mx-70,my-70,140,140);
    c.fillStyle="#fff4c8"; c.beginPath(); c.arc(mx,my,22,0,6.3); c.fill(); c.globalCompositeOperation="destination-out"; c.beginPath(); c.arc(mx+9,my-5,19,0,6.3); c.fill(); c.restore();
    if (e<6200 && Math.random()<.03) sh.push({x:w*(.3+Math.random()*.7),y:Math.random()*h*.3,l:1});
    sh.forEach(s=>{ s.x-=5; s.y+=3; s.l-=.018; if (s.l>0){ const g=c.createLinearGradient(s.x,s.y,s.x+60,s.y-36); g.addColorStop(0,`rgba(255,255,255,${s.l})`); g.addColorStop(1,"rgba(255,255,255,0)"); c.strokeStyle=g; c.lineWidth=2.4; c.lineCap="round"; c.beginPath(); c.moveTo(s.x,s.y); c.lineTo(s.x+60,s.y-36); c.stroke(); fxSpark(c,s.x,s.y,7,"#fff",s.l); } });
    c.globalAlpha=Math.min(e/900,1); c.fillStyle="#fff"; c.font="700 20px sans-serif"; c.textAlign="center"; c.shadowColor="#9ad"; c.shadowBlur=10; c.fillText("✦ "+t("fx_miss")+" ✦",w/2,h*.55); c.globalAlpha=1; c.shadowBlur=0;
    c.fillStyle="#0b0f2e"; c.beginPath(); c.moveTo(0,h); for(let i=0;i<=20;i++) c.lineTo(i*w/20,h-22-Math.abs(Math.sin(i*1.7))*26); c.lineTo(w,h); c.fill(); });
}
Object.assign(T.ar, {fx_miss:"ببالي شو بحبك"}); Object.assign(T.en, {fx_miss:"Thinking of you"});
function fxTree(l,dur){
  const orn=[[100,64,"#ff5a78"],[84,96,"#ffd166"],[118,100,"#7fd0ff"],[66,134,"#ff9f43"],[100,128,"#ff5a78"],[136,138,"#a5f3c0"],[52,170,"#7fd0ff"],[88,166,"#ffd166"],[124,172,"#ff5a78"],[152,168,"#ff9f43"]];
  const s=document.createElementNS(FX_SVG,"svg"); s.setAttribute("class","tr"); s.setAttribute("viewBox","0 0 200 220");
  s.innerHTML=`<rect x="92" y="182" width="16" height="20" rx="3" fill="#8a5a3b"/>
 <path d="M100 38L52 112h96z" fill="url(#tg)"/><path d="M100 70L38 150h124z" fill="url(#tg)" stroke="#0f6a3e" stroke-width="1"/><path d="M100 104L24 190h152z" fill="url(#tg)" stroke="#0f6a3e" stroke-width="1"/>
 <path d="M100 40L56 108" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/>
 <path d="M60 112q40 14 80 0M44 150q56 18 112 0M30 188q70 20 140 0" fill="none" stroke="#ffe9a8" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/>
 ${orn.map((o,i)=>`<circle class="tw" style="animation-delay:${(i*.17).toFixed(2)}s" cx="${o[0]}" cy="${o[1]}" r="6" fill="${o[2]}"/><circle cx="${o[0]-2}" cy="${o[1]-2}" r="1.6" fill="#fff" opacity=".9"/>`).join("")}
 <g class="pu"><circle cx="100" cy="26" r="20" fill="#ffd23f" opacity=".25"/><path d="M100 8l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z" fill="url(#sg)"/></g>
 <rect x="40" y="196" width="26" height="20" rx="2" fill="#ff5a78"/><rect x="51" y="196" width="4" height="20" fill="#ffe9a8"/>
 <rect x="134" y="200" width="30" height="16" rx="2" fill="#7fd0ff"/><rect x="147" y="200" width="4" height="16" fill="#fff"/><rect x="70" y="204" width="20" height="12" rx="2" fill="#ffd166"/><rect x="78" y="204" width="4" height="12" fill="#ff5a78"/>`;
  l.append(s);
  fxRun(l,dur,(c,w,h,e,P)=>{
    if (Math.random()<.4) P.push({x:Math.random()*w,y:-6,r:1+Math.random()*2.2,vy:.6+Math.random()*.9,ph:Math.random()*6});
    P.forEach(p=>{ p.y+=p.vy; p.ph+=.03; p.x+=Math.sin(p.ph)*.4; c.fillStyle="rgba(255,255,255,.9)"; c.beginPath(); c.arc(p.x,p.y,p.r,0,6.3); c.fill(); });
    if (P.length>140) P.splice(0,P.length-140);
    if (Math.random()<.08) fxSpark(c,Math.random()*w,Math.random()*h*.6,4+Math.random()*4,"#fff",.9); });
}

// استقبال (حبيب): تشغيل آخر هدية متحركة جديدة مرة واحدة
function fxCheck(rows){
  try {
    const mine = rows.filter(g => g.recipient===session.uid && g.id);
    const top = mine.filter(g => FX_KINDS.includes(g.kind)).reduce((a,b)=> !a || b.id>a.id ? b : a, null);
    let seen = localStorage.getItem("fxSeen");
    if (seen === null){ localStorage.setItem("fxSeen", String(mine.reduce((a,g)=>Math.max(a,g.id),0))); return; }
    if (top && top.id > +seen){ localStorage.setItem("fxSeen", String(top.id)); setTimeout(()=>playFx(top.kind), 600); }
  } catch(e){}
}
// استقبال (صديق): تشغيل تلقائي مرة واحدة إن كانت الرسالة جديدة (آخر 10 دقائق)
function fxAuto(m){
  try {
    if (!FX_KINDS.includes(m.body) || m.sender===session.uid || !m.id) return;
    const key = "fxSeenF", seen = JSON.parse(localStorage.getItem(key)||"[]");
    if (seen.includes(m.id)) return;
    seen.push(m.id); localStorage.setItem(key, JSON.stringify(seen.slice(-200)));
    if (Date.now() - new Date(m.created_at).getTime() < 600000) setTimeout(()=>playFx(m.body), 500);
  } catch(e){}
}

// منع الإرسال بالواجهة: التاج والجوهرة للمدفوع دائماً، والمتحركة عند تشغيل القفل
const giftBlocked = k => (k==="crown"||k==="gem") ? !PLUS.plus : FX_KINDS.includes(k) && plusLocked();
