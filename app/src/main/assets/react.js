/* Animated sticker reactions on chat messages (couple mode). */
(() => {
  const IMG = {"😂":"laugh","😢":"sad","😮":"wow","👌":"ok","🔥":"fire","❤️":"heart"};
  const EMO = Object.keys(IMG);
  const pic = (e, cls) => { const n = IMG[e]; if (!n) return el("span", "", e); const i = el("img", "emo " + n + (cls ? " " + cls : "")); i.src = "emo/" + n + ".png"; i.alt = e; i.draggable = false; return i; };
  const css = document.createElement("style");
  css.textContent = `img.emo{width:28px;height:28px;display:block;pointer-events:none;transform-origin:50% 60%;-webkit-user-drag:none}
  .rx{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}
  .rx button{display:flex;align-items:center;gap:1px;padding:1px 4px;min-height:0;border-radius:14px;background:var(--card-bg,#fff);color:var(--ink,#222);border:1px solid #0002;box-shadow:0 2px 6px #0003;font-size:12px;font-weight:700}
  .rx button.mine{border-color:var(--accent,#c36)}
  .rx img.emo{width:22px;height:22px}
  img.emo.heart{animation:ex-heart 1.1s ease-in-out infinite}
  img.emo.fire{animation:ex-fire .9s ease-in-out infinite;transform-origin:50% 90%}
  img.emo.laugh{animation:ex-laugh .8s ease-in-out infinite}
  img.emo.sad{animation:ex-sad 1.8s ease-in-out infinite}
  img.emo.wow{animation:ex-wow 1.6s ease-in-out infinite}
  img.emo.ok{animation:ex-ok 1.4s ease-in-out infinite}
  @keyframes ex-heart{0%,100%{transform:scale(1)}20%{transform:scale(1.22)}40%{transform:scale(1)}55%{transform:scale(1.14)}}
  @keyframes ex-fire{0%,100%{transform:scale(1,1) rotate(-2deg)}50%{transform:scale(.94,1.12) rotate(2deg)}}
  @keyframes ex-laugh{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-3px) rotate(6deg)}}
  @keyframes ex-sad{0%,100%{transform:translateY(0)}50%{transform:translateY(2px) scale(.96)}}
  @keyframes ex-wow{0%,70%,100%{transform:scale(1)}80%{transform:scale(1.2)}90%{transform:scale(.95)}}
  @keyframes ex-ok{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) scale(1.06)}}`;
  document.head.append(css);
  window.__rx = { EMO, pic };
  const open = window.showChat;
  window.showChat = function(){
    open.apply(this, arguments);
    const list = $("list"); if (!list) return;
    let rx = [], tok = null, alive = true;
    window.__rxSend = async (id, e) => { try { await rpc("react", {p_id:id, p_emoji:e}); await refresh(); } catch(x){} };
    const paint = () => {
      list.querySelectorAll(".msg").forEach(box => {
        const id = Number(box.dataset.id); if (!id) return;
        const mine = new Map(), cnt = new Map();
        for (const r of rx) if (r.m === id){ cnt.set(r.e, (cnt.get(r.e)||0)+1); if (r.u === session.uid) mine.set(r.e, 1); }
        let box2 = box.querySelector(".rx");
        const key = [...cnt].map(([e,n]) => e+n+(mine.has(e)?"*":"")).join("");
        if (!cnt.size){ if (box2) box2.remove(); box.classList.remove("hasrx"); return; }
        box.classList.add("hasrx");
        if (box2 && box2.dataset.k === key) return;
        if (!box2){ box2 = el("div","rx"); const tm = box.querySelector(".time"); box.insertBefore(box2, tm || null); }
        box2.dataset.k = key; box2.replaceChildren();
        for (const [e,n] of cnt){
          const b = el("button", mine.has(e) ? "mine" : ""); b.append(pic(e)); if (n > 1) b.append(document.createTextNode(String(n)));
          b.onclick = ev => { ev.stopPropagation(); rpc("react", {p_id:id, p_emoji:e}).then(refresh).catch(()=>{}); };
          box2.append(b);
        }
      });
    };
    const refresh = async () => { try { const r0 = await rpc("list_reactions"); rx = Array.isArray(r0) ? r0 : []; paint(); } catch(e){} };
    new MutationObserver(paint).observe(list, {childList:true});
    refresh();
    (async function loop(){
      while (alive && $("list") === list){
        await new Promise(r => setTimeout(r, 4000));
        if ($("list") !== list) break;
        try { const p = await window.__pulse(); const t2 = p && p.reactions != null ? String(p.reactions) : null; if (t2 === null || t2 !== tok){ tok = t2; await refresh(); } } catch(e){}
      }
    })();
  };
})();
