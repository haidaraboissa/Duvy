// 0.17: هدايا بأسلوب الأنمي: إطار لكل هدية + أيقونة مرسومة + حركة
const GIFT_FRAME_OF = {
  sky:["balloon","cloud","sun","coffee","cake","choc","ribbon","bouquet","daisy","lavender","jasmine","sunflower"],
  pink:["heart","kiss","bear","rose","letter","ring","love","tulip","carnation","lily"],
  night:["moon","star","crown","gem","lock","key","miss","iris","orchid"]
};
const GIFT_IMG = {}; // الهدايا التي لها صورة
["balloon","cloud","sun","coffee","cake","choc","ribbon","bouquet","heart","kiss","bear","rose","letter","ring","moon","star","crown","gem","lock","key"].forEach(k => GIFT_IMG[k] = "gifts/"+k+".webp");
["daisy","sunflower","tulip","lavender","jasmine","iris","lily","rose","orchid"].forEach(k => GIFT_IMG["f_"+k] = "gifts/f_"+k+".webp");
const flowerPic = (id, cls="fpic") => GIFT_IMG["f_"+id] ? `<img class="${cls}" src="${GIFT_IMG["f_"+id]}" alt="" draggable="false" style="animation-delay:${(-Math.random()*3).toFixed(2)}s">` : flowerIcon(id);
const FRAME_ORDER = ["sky","pink","night"];
function giftFrame(kind){
  const base = kind.replace(/^f_/,"");
  for (const f of FRAME_ORDER) if (GIFT_FRAME_OF[f].includes(base)) return f;
  const w = /^w(\d+)$/.exec(kind); // العبارات الشاعرية تتناوب على الإطارات الثلاثة
  return FRAME_ORDER[((w ? +w[1] : 0) - 1 + 3) % 3];
}
const GIFT_CSS = `
.gifts{grid-template-columns:repeat(3,1fr)!important;gap:8px!important}
html #app button.gift,html #app button.gift.on,html #app button.gift:active:not(:disabled){background:none!important;border:0!important;box-shadow:none!important;padding:0!important;min-height:0!important;aspect-ratio:auto!important;border-radius:0!important;display:flex;flex-direction:column;align-items:center;gap:3px;grid-column:auto!important;overflow:visible;outline:0!important}
html #app button.gift small{font-size:11px;font-weight:700;opacity:.9;line-height:1.2;text-align:center}
.gcard{position:relative;display:block;width:100%;aspect-ratio:1/1;background:center/100% 100% no-repeat;border-radius:14px;overflow:hidden;transition:transform .2s,filter .2s}
.gcard.fr-sky{background-image:url(gifts/frame_sky.webp)}.gcard.fr-pink{background-image:url(gifts/frame_pink.webp)}.gcard.fr-night{background-image:url(gifts/frame_night.webp)}
.gcard.fr-sky{background-color:#f5f9ff}.gcard.fr-pink{background-color:#fff6fb}.gcard.fr-night{background-color:#0c0a24}
button.gift.on .gcard{filter:drop-shadow(0 0 7px #ffd54f) drop-shadow(0 0 3px #fff);transform:scale(1.03)}
button.gift.on small::before{content:"✦ "}
.gcard .gimg{position:absolute;left:19%;top:17%;width:62%;height:66%;object-fit:contain;filter:drop-shadow(0 3px 3px #0003);transform-origin:50% 60%}
.gcard .glint{position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,#ffffff99 50%,transparent 60%);transform:translateX(-120%);animation:gglint 4.800s ease-in-out infinite;pointer-events:none;mix-blend-mode:soft-light}
.gcard .sp{position:absolute;font-style:normal;font-size:10px;color:#fff8c4;text-shadow:0 0 4px #ffd54f;animation:gtwk 1.800s ease-in-out infinite alternate;pointer-events:none}
.gcard.fr-night .sp{color:#e6dcff;text-shadow:0 0 5px #b388ff}
.gcard .sp.s1{left:24%;top:22%}.gcard .sp.s2{right:22%;bottom:26%;animation-delay:-.9s}
.gcard .gword{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;direction:rtl;font-family:"Amiri","Noto Naskh Arabic","Droid Arabic Naskh",serif;font-weight:700;font-size:11px;line-height:1.45;padding:15.5%;color:#4a2c5a}
.gcard.fr-sky .gword{color:#2b4a7a}.gcard.fr-pink .gword{color:#8a2a5c}
.gcard.fr-night .gword{color:#efe6ff;text-shadow:0 0 6px #9575cd,0 0 2px #fff}
.gcard .gword span{display:block;animation:gshine 3.200s ease-in-out infinite alternate}
.gcard .gflower{position:absolute;left:21%;top:21%;width:58%;height:58%;transform-origin:50% 90%;animation:g-sway 3s ease-in-out infinite alternate}
.gcard .gflower svg{width:100%;height:100%;filter:drop-shadow(0 2px 3px #0003)}
.gi .gimg{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px #0003)}
.face .gi{width:150px;height:150px}.toprow .gift-mini .gi .gimg{width:36px;height:36px}
.gcard .vip{position:absolute;right:7%;bottom:6%;display:flex;align-items:center;gap:2px;padding:1px 7px 2px 6px;border-radius:9px 3px 9px 3px;background:linear-gradient(135deg,#fff6c2 0%,#ffd45a 38%,#c8890a 70%,#ffe28a 100%);border:1px solid #fff3b8;box-shadow:0 0 8px #ffc83dcc,0 1px 3px #0008,inset 0 1px 1px #fff;overflow:hidden;z-index:2}
.gcard .vip b{font:italic 900 10px/1.1 Georgia,"Times New Roman",serif;letter-spacing:.8px;color:#5a3300;text-shadow:0 1px 0 #fff3b8,0 0 3px #fff8d6}
.gcard .vip i{font-style:normal;font-size:8px;color:#fff;text-shadow:0 0 4px #ff9800;animation:gtwk 1.400s ease-in-out infinite alternate}
.gcard .vip::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#fffffff0 50%,transparent 65%);transform:translateX(-130%);animation:gvip 3.200s ease-in-out infinite}
@keyframes gvip{0%,45%{transform:translateX(-130%)}80%,100%{transform:translateX(130%)}}
.gcard.flower .gimg{object-position:50% 100%;transform-origin:50% 100%;animation:g-sway 2.800s ease-in-out infinite alternate}
.fpic{width:44px;height:44px;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;animation:g-sway 2.800s ease-in-out infinite alternate}
.seed .fpic{width:46px;height:46px}.picked .fpic{width:46px;height:46px}
.fimg{transform-box:fill-box;transform-origin:50% 100%;animation:g-sway 3s ease-in-out infinite alternate}
@keyframes gglint{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(120%)}}
@keyframes gtwk{from{opacity:.2;transform:scale(.6)}to{opacity:1;transform:scale(1.2)}}
@keyframes gshine{from{opacity:.82}to{opacity:1}}
@keyframes g-float{from{transform:translateY(3px) rotate(-2deg)}to{transform:translateY(-4px) rotate(2deg)}}
@keyframes g-drift{from{transform:translateX(-4px)}to{transform:translateX(4px) translateY(-2px)}}
@keyframes g-pulse{from{transform:scale(.95);filter:drop-shadow(0 0 2px #ffc107) brightness(1)}to{transform:scale(1.08);filter:drop-shadow(0 0 9px #ffc107) brightness(1.1)}}
@keyframes g-wig{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes g-sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes g-beat{0%,100%{transform:scale(1)}15%{transform:scale(1.14)}30%{transform:scale(1)}45%{transform:scale(1.1)}60%{transform:scale(1)}}
@keyframes g-pop{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.1) rotate(4deg)}}
@keyframes g-bounce{0%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}55%{transform:translateY(0) scale(1.04,.96)}}
@keyframes g-hop{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-6px) rotate(-5deg)}60%{transform:translateY(0) rotate(4deg)}}
@keyframes g-rock{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes g-twinkle{0%,100%{transform:scale(1) rotate(0);filter:brightness(1)}50%{transform:scale(1.1) rotate(8deg);filter:brightness(1.25) drop-shadow(0 0 8px #ffe082)}}
@keyframes g-shake{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(-9deg)}80%{transform:rotate(8deg)}86%{transform:rotate(-6deg)}92%{transform:rotate(4deg)}}
@keyframes g-swing{from{transform:rotate(-12deg)}to{transform:rotate(10deg)}}
@keyframes g-shim{from{filter:brightness(.95) drop-shadow(0 0 2px #b388ff)}to{filter:brightness(1.3) drop-shadow(0 0 10px #b388ff)}}
.a-balloon .gimg,.gimg.a-balloon{animation:g-float 3s ease-in-out infinite alternate}
.a-cloud .gimg,.gimg.a-cloud{animation:g-drift 3.500s ease-in-out infinite alternate}
.a-sun .gimg,.gimg.a-sun{animation:g-pulse 2.200s ease-in-out infinite alternate}
.a-coffee .gimg,.gimg.a-coffee{animation:g-float 2.600s ease-in-out infinite alternate}
.a-cake .gimg,.gimg.a-cake{animation:g-wig 2.200s ease-in-out infinite alternate}
.a-choc .gimg,.gimg.a-choc{animation:g-wig 2.800s ease-in-out infinite alternate}
.a-ribbon .gimg,.gimg.a-ribbon{animation:g-pop 2.400s ease-in-out infinite}
.a-bouquet .gimg,.gimg.a-bouquet{animation:g-sway 2.800s ease-in-out infinite alternate;transform-origin:50% 95%}
.a-heart .gimg,.gimg.a-heart{animation:g-beat 1.500s ease-in-out infinite}
.a-kiss .gimg,.gimg.a-kiss{animation:g-pop 1.800s ease-in-out infinite}
.a-bear .gimg,.gimg.a-bear{animation:g-bounce 1.800s ease-in-out infinite}
.a-rose .gimg,.gimg.a-rose{animation:g-sway 3s ease-in-out infinite alternate;transform-origin:50% 95%}
.a-letter .gimg,.gimg.a-letter{animation:g-hop 2.400s ease-in-out infinite}
.a-ring .gimg,.gimg.a-ring{animation:g-twinkle 2.400s ease-in-out infinite}
.a-moon .gimg,.gimg.a-moon{animation:g-rock 3.500s ease-in-out infinite alternate;transform-origin:50% 15%}
.a-star .gimg,.gimg.a-star{animation:g-twinkle 2s ease-in-out infinite}
.a-crown .gimg,.gimg.a-crown{animation:g-float 2.800s ease-in-out infinite alternate}
.a-gem .gimg,.gimg.a-gem{animation:g-shim 1.800s ease-in-out infinite alternate}
.a-lock .gimg,.gimg.a-lock{animation:g-shake 3.600s ease-in-out infinite;transform-origin:50% 20%}
.a-key .gimg,.gimg.a-key{animation:g-swing 2.200s ease-in-out infinite alternate;transform-origin:80% 15%}
@media (prefers-reduced-motion:reduce){.gcard *,.gimg{animation:none!important}}
`;
(()=>{ const st = document.createElement("style"); st.textContent = GIFT_CSS; document.head.append(st); })();

// صورة الهدية وحدها (للواجهة والنافذة المنبثقة)
function giftImg(kind){
  const i = el("img","gimg a-"+kind); i.src = GIFT_IMG[kind]; i.alt = ""; i.draggable = false; return i;
}
// بطاقة كاملة بإطارها وحركتها (لقسم الهدايا)
function giftCard(kind){
  const c = el("span","gcard fr-"+giftFrame(kind)+" a-"+kind+(kind.startsWith("f_") ? " flower" : ""));
  if (GIFT_IMG[kind]){ const im = giftImg(kind); if (kind.startsWith("f_")) im.style.animationDelay = (-Math.random()*2.8).toFixed(2)+"s"; c.append(im); }
  else if (kind.startsWith("f_") && HEADS[kind.slice(2)]){ const f = el("span","gflower"); f.innerHTML = flowerIcon(kind.slice(2)); c.append(f); }
  else if (isWord(kind)){ const w = el("span","gword"); w.append(el("span","",t(GIFTS[kind]))); c.append(w); }
  else c.append(giftView(kind));
  c.append(el("i","glint"), el("i","sp s1","✦"), el("i","sp s2","✦"));
  if (kind==="crown" || kind==="gem"){ const v = el("span","vip"); v.append(el("b","","VIP"), el("i","","✦")); c.append(v); }
  return c;
}
