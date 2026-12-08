// 0.23: زر «حيواننا» بالواجهة الرئيسية يعرض الحيوان نفسه متحركاً
(()=>{ const st = document.createElement("style"); st.textContent = `
#pet .round{overflow:visible}
.ptile{position:absolute;left:50%;bottom:-2px;width:86%;translate:-50% 0;transform-origin:50% 100%;pointer-events:none;filter:drop-shadow(0 3px 3px #0003);animation:ptbob 2.6s ease-in-out infinite}
.ptile.jump{animation:ptjump .9s ease-out}
.ptheart{position:absolute;right:-2px;top:-6px;font-size:16px;pointer-events:none;animation:ptheart 2.6s ease-in-out infinite}
@keyframes ptbob{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.96)}}
@keyframes ptjump{0%{transform:translateY(0)}35%{transform:translateY(-14px) scale(.96,1.05)}70%{transform:translateY(0) scale(1.05,.95)}100%{transform:translateY(0)}}
@keyframes ptheart{0%,60%,100%{opacity:0;transform:translateY(4px) scale(.6)}75%{opacity:1;transform:translateY(-4px) scale(1)}}`; document.head.append(st); })();
function petTile(){
  const kind = localStorage.getItem("petKind"), round = document.querySelector("#pet .round");
  if (!round || !kind) return;
  round.style.position = "relative";
  const img = el("img","ptile"); img.src = `pets/${kind}_smile.webp`; img.alt = "";
  round.replaceChildren(img, el("i","ptheart","💗"));
  const timer = setInterval(()=>{
    if (!img.isConnected){ clearInterval(timer); return; }
    img.src = `pets/${kind}_happy.webp`; img.classList.add("jump");
    setTimeout(()=>{ img.classList.remove("jump"); img.src = `pets/${kind}_smile.webp`; }, 950);
  }, 7000);
}
