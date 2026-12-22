/* Emoji reactions on chat messages (couple mode). */
(() => {
  const EMO = ["👍","❤️","😂","😮","😢","🔥"];
  const css = document.createElement("style");
  css.textContent = `#rxbar{display:flex;gap:6px;align-items:center}#rxbar button{padding:2px 6px;font-size:20px;background:transparent;border:0;box-shadow:none;min-width:0}
  .rx{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.rx button{padding:1px 7px;font-size:13px;border-radius:12px;min-height:0;background:#0000001a;color:inherit;border:1px solid transparent;box-shadow:none}
  .rx button.mine{border-color:var(--accent,#c36)}`;
  document.head.append(css);
  const open = window.showChat;
  window.showChat = function(){
    open.apply(this, arguments);
    const list = $("list"), bar = $("bar"); if (!list || !bar) return;
    let rx = [], tok = null, alive = true;
    const bar2 = el("span"); bar2.id = "rxbar"; bar2.hidden = true;
    for (const e of EMO){ const b = el("button","",e); b.onclick = () => send(e); bar2.append(b); }
    bar.insertBefore(bar2, bar.firstChild);
    const picked = () => [...list.querySelectorAll(".msg.sel")];
    const sync = () => { const p = picked(); bar2.hidden = !(p.length === 1 && !p[0].querySelector(".gone")); };
    new MutationObserver(sync).observe(list, {subtree:true, attributes:true, attributeFilter:["class"]});
    const send = async e => {
      const p = picked(); if (p.length !== 1) return;
      const id = Number(p[0].dataset.id);
      try { await rpc("react", {p_id:id, p_emoji:e}); $("b_x").click(); await refresh(); } catch(x){}
    };
    const paint = () => {
      list.querySelectorAll(".msg").forEach(box => {
        const id = Number(box.dataset.id); if (!id) return;
        const mine = new Map(), cnt = new Map();
        for (const r of rx) if (r.m === id){ cnt.set(r.e, (cnt.get(r.e)||0)+1); if (r.u === session.uid) mine.set(r.e, 1); }
        let box2 = box.querySelector(".rx");
        const key = [...cnt].map(([e,n]) => e+n+(mine.has(e)?"*":"")).join("");
        if (!cnt.size){ if (box2) box2.remove(); return; }
        if (box2 && box2.dataset.k === key) return;
        if (!box2){ box2 = el("div","rx"); const tm = box.querySelector(".time"); box.insertBefore(box2, tm || null); }
        box2.dataset.k = key; box2.replaceChildren();
        for (const [e,n] of cnt){
          const b = el("button", mine.has(e) ? "mine" : "", e + (n > 1 ? " " + n : ""));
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
