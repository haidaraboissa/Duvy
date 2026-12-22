/* Love jar v2 (couple mode): notes are written on old paper, sealed with wax, dropped into a glass jar,
   and open for both partners after a delay (Duvy+: 7 days, free: 15 days). */
Object.assign(T.ar, {jr_t:"مرطبان الحب", jr_write:"✍️ احتفظ برسالة لنفتحها سوا بعد {d} يوم", jr_write_in:"بتقدر تكتب رسالة جديدة بعد {t}",
  jr_ph:"اكتب رسالتك هون…", jr_seal:"اختمها وحطها بالمرطبان 💌", jr_sent:"انختمت وانحطت بالمرطبان 💌", jr_fail:"ما انحفظت، جرب مرة تانية",
  jr_empty:"المرطبان فاضي، اكتب أول رسالة 💗", jr_plus:"Duvy+ 💎 تنفتح الرسائل بعد 7 أيام بدل 15، ورسالة كل يوم", jr_d:"{n} يوم", jr_h:"{n} ساعة", jr_m:"{n} دقيقة",
  jr_close:"إغلاق", jr_from_me:"رسالتك", jr_from:"رسالة من {n}", jr_wait:"تنفتح بعد {t}", jr_ready:"اضغط لفك الختم 💗", jr_old:"الرسائل يلي فتحتوها",
  jr_both:"قرأتوها الاثنين 💞", jr_tap:"اضغط على المرطبان", jr_hint:"الرسائل بتنفتح للطرفين بعد {d} يوم من كتابتها"});
Object.assign(T.en, {jr_t:"Love jar", jr_write:"✍️ Keep a note to open together in {d} days", jr_write_in:"You can write a new note in {t}",
  jr_ph:"Write your note here…", jr_seal:"Seal it and put it in the jar 💌", jr_sent:"Sealed and added to the jar 💌", jr_fail:"Could not save, try again",
  jr_empty:"The jar is empty, write the first note 💗", jr_plus:"Duvy+ 💎 notes open after 7 days instead of 15, and one note a day", jr_d:"{n} d", jr_h:"{n} h", jr_m:"{n} min",
  jr_close:"Close", jr_from_me:"Your note", jr_from:"Note from {n}", jr_wait:"Opens in {t}", jr_ready:"Tap to break the seal 💗", jr_old:"Notes you opened",
  jr_both:"You both read it 💞", jr_tap:"Tap the jar", jr_hint:"Notes open for both of you {d} days after they are written"});

(() => {
  const css = document.createElement("style");
  css.textContent = `
  .jarbox{display:flex;justify-content:center;padding:4px 0}
  .jarbox svg{width:min(60vw,230px);height:auto;overflow:visible;filter:drop-shadow(0 10px 14px #0003)}
  svg .bob{animation:jbob 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes jbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}
  svg .spark{animation:jtw 2.6s ease-in-out infinite}@keyframes jtw{0%,100%{opacity:.15}50%{opacity:1}}
  svg .lid{transition:transform .55s cubic-bezier(.3,1.4,.5,1);transform-box:fill-box;transform-origin:center}
  svg .drop{animation:jdrop .8s cubic-bezier(.3,1.3,.5,1) both}@keyframes jdrop{from{transform:translateY(-120px);opacity:0}to{transform:none;opacity:1}}
  #jar_mini{order:5;width:38px;height:38px;padding:0;border:0;background:none;box-shadow:none;min-width:0;display:flex;align-items:center;justify-content:center;flex:none}
  #jar_mini svg{width:34px;height:42px;overflow:visible;filter:drop-shadow(0 2px 3px #0004)}
  #jar_mini.ready svg{animation:jglow 1.6s ease-in-out infinite}
  @keyframes jglow{0%,100%{filter:drop-shadow(0 0 2px #ffd36a)}50%{filter:drop-shadow(0 0 9px #ffb300)}}
  .jnote{text-align:center;font-size:13px;opacity:.85;margin:2px 0}
  .jenvs{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
  .jenv{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;background:transparent;border:0;box-shadow:none;color:var(--ink);font-size:12px;min-width:0}
  .jenv svg{width:100%;max-width:120px;height:auto;filter:drop-shadow(0 3px 4px #0003)}
  .jenv.wait svg{filter:grayscale(.55) brightness(.9) drop-shadow(0 3px 4px #0003)}
  .jenv.ready svg{animation:jglow 1.8s ease-in-out infinite}
  .jov{position:fixed;inset:0;z-index:60;background:rgba(20,10,30,.72);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
  .jstage{position:relative;width:min(92vw,360px);display:flex;flex-direction:column;gap:12px;align-items:center}
  .parch{position:relative;width:100%;box-sizing:border-box;padding:34px 28px 30px;color:#3b2410;font-family:"Noto Naskh Arabic","Amiri",Georgia,serif;font-size:18px;line-height:1.9;
    background:radial-gradient(ellipse at 22% 12%,#fff6d8 0%,#efd7a2 52%,#d9b36f 100%);box-shadow:inset 0 0 46px #8a5a1e99,inset 0 0 6px #5b3510;transform-origin:50% 100%}
  .parch::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.55;mix-blend-mode:multiply;
    background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .55 0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>"),
    radial-gradient(circle at 78% 70%,#a8742a55 0,#0000 22%),radial-gradient(circle at 14% 82%,#a8742a44 0,#0000 18%)}
  .parch textarea{position:relative;width:100%;min-height:210px;box-sizing:border-box;background:transparent;border:0;outline:0;resize:none;color:inherit;font:inherit;text-align:center;box-shadow:none}
  .parch textarea::placeholder{color:#3b241088}
  .parch .ptxt{position:relative;white-space:pre-wrap;word-break:break-word;text-align:center;min-height:150px}
  .parch small{display:block;text-align:center;font-size:12px;opacity:.65;font-family:sans-serif}
  .jpw{width:100%;filter:drop-shadow(0 12px 18px #000a)}
  .penv{position:absolute;left:50%;top:50%;width:230px;transform:translate(-50%,-50%) scale(.6);opacity:0;pointer-events:none}
  .penv svg{width:100%;height:auto;filter:drop-shadow(0 8px 12px #000a)}
  .jstage.fold .jpw{animation:pfold 1s ease-in forwards}
  @keyframes pfold{0%{transform:none;opacity:1}60%{transform:scale(.7,.42) translateY(30px);opacity:1}100%{transform:scale(.45,.2) translateY(60px);opacity:0}}
  .jstage.fold .penv{animation:penvIn .6s .55s ease-out forwards}
  @keyframes penvIn{from{opacity:0;transform:translate(-50%,-50%) scale(.6)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
  .jstage.stamp .seal{animation:pstamp .5s cubic-bezier(.3,1.6,.5,1) both}
  @keyframes pstamp{from{transform:scale(2.6);opacity:0}to{transform:scale(1);opacity:1}}
  .jstage.fly .penv{animation:pfly .9s ease-in forwards}
  @keyframes pfly{from{opacity:1;transform:translate(-50%,-50%) scale(1)}to{opacity:0;transform:translate(-50%,-70vh) scale(.12)}}
  .seal{transform-box:fill-box;transform-origin:center}
  .jstage.crack .sl{animation:pcl .7s ease-out forwards}.jstage.crack .sr{animation:pcr .7s ease-out forwards}
  @keyframes pcl{to{transform:translate(-26px,8px) rotate(-28deg);opacity:0}}@keyframes pcr{to{transform:translate(26px,8px) rotate(28deg);opacity:0}}
  .sl,.sr{transform-box:fill-box;transform-origin:center}
  .jstage.unfold .parch{animation:punf .8s ease-out both}
  @keyframes punf{from{transform:scaleY(.04);opacity:0}to{transform:none;opacity:1}}
  .jhist{margin-top:6px}.jhist .row{display:block;padding:10px 12px;margin:6px 0;border-radius:12px;background:var(--card-bg,#fff8);white-space:pre-wrap}
  .jhist small{display:block;opacity:.6;margin-top:4px}
  html[data-dark] .jarbox svg{filter:drop-shadow(0 10px 18px #0009)}`;
  document.head.append(css);

  const fmt = s => { const d = Math.floor(s/86400), h = Math.floor(s%86400/3600), m = Math.max(1, Math.ceil(s%3600/60));
    return d >= 1 ? t("jr_d").replace("{n}", d + (h ? "+" : "")) : h >= 1 ? t("jr_h").replace("{n}", h) : t("jr_m").replace("{n}", m); };
  const rnd = (id, k) => { const x = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const SCR = `<g id="scr"><rect x="-23" y="-8" width="46" height="16" rx="3" fill="url(#pa)" stroke="#c9964a" stroke-width=".6"/>
      <ellipse cx="-23" cy="0" rx="4" ry="8.4" fill="#ecd09a" stroke="#c9964a" stroke-width=".7"/><ellipse cx="-23" cy="0" rx="1.6" ry="4.4" fill="none" stroke="#b9843c" stroke-width=".6"/>
      <ellipse cx="23" cy="0" rx="4" ry="8.4" fill="#ecd09a" stroke="#c9964a" stroke-width=".7"/><ellipse cx="23" cy="0" rx="1.6" ry="4.4" fill="none" stroke="#b9843c" stroke-width=".6"/>
      <rect x="-3.6" y="-9" width="7.2" height="18" rx="1" fill="#ff5f9e"/><rect x="-1" y="-9" width="2" height="18" fill="#ffb3d1" opacity=".7"/>
      <path d="M0 2.6 C-4.4 -1.4 -2.2 -5 0 -2.6 C2.2 -5 4.4 -1.4 0 2.6Z" transform="translate(0 .4) scale(1.05)" fill="#fff"/></g>`;
  function jarSvg(ids, lastNew, cap = 24){
    const sc = ids.slice(-cap).map((id, i) => {
      const row = Math.floor(i / 3), col = i % 3;
      const x = 58 + col * 52 + (rnd(id,1) - .5) * 14, y = 246 - row * 19 + (rnd(id,2) - .5) * 4, r = (rnd(id,3) - .5) * 50;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(1.15)"><g class="${id === lastNew ? "drop" : "bob"}" style="animation-delay:-${(i*.37).toFixed(2)}s"><use href="#scr"/></g></g>`;
    }).join("");
    return `<svg viewBox="0 0 220 290" role="img" aria-label="jar"><defs>
    <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#cfe9ff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
    <linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#efd3a0"/></linearGradient>
    <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#b9842c"/><stop offset=".45" stop-color="#ffe9a0"/><stop offset="1" stop-color="#a8741f"/></linearGradient>
    <clipPath id="inside"><path d="M72 62 C72 76 28 84 28 116 L28 234 C28 256 42 264 62 264 L158 264 C178 264 192 256 192 234 L192 116 C192 84 148 76 148 62 Z"/></clipPath>${SCR}</defs>
  <ellipse cx="110" cy="272" rx="82" ry="9" fill="#0003"/>
  <path d="M72 62 C72 76 28 84 28 116 L28 234 C28 256 42 264 62 264 L158 264 C178 264 192 256 192 234 L192 116 C192 84 148 76 148 62 Z" fill="#cfe9ff" fill-opacity=".10"/>
  <g clip-path="url(#inside)">${sc}</g>
  <path d="M72 62 C72 76 28 84 28 116 L28 234 C28 256 42 264 62 264 L158 264 C178 264 192 256 192 234 L192 116 C192 84 148 76 148 62 Z" fill="url(#gl)" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
  <path d="M40 120 C38 160 38 200 42 238" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" fill="none"/>
  <path d="M182 130 C183 160 183 190 180 214" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round" fill="none"/>
  <rect x="68" y="50" width="84" height="14" rx="5" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".7"/>
  <g class="lid"><rect x="62" y="26" width="96" height="26" rx="8" fill="url(#gold)" stroke="#8a5a14" stroke-width="1.2"/>
    <path d="M70 34 H150" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/><path d="M70 44 H150" stroke="#7a4c0f" stroke-opacity=".35" stroke-width="1.4"/>
    <path d="M110 31 c-5 -5 -9 0 -5 4 l5 5 l5 -5 c4 -4 0 -9 -5 -4z" fill="#ff5f9e" stroke="#fff" stroke-width=".8" transform="translate(0 -2)"/></g>
  <g fill="#fff"><path class="spark" d="M12 70 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" style="animation-delay:-.4s"/>
    <path class="spark" d="M206 150 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6z" style="animation-delay:-1.4s"/></g></svg>`;
  }
  // sealed envelope with wax seal (original artwork)
  const WAX = `<g class="seal"><g class="sl"><path d="M80 52 C70 52 62 60 62 70 C62 80 70 88 80 88 L80 52Z" fill="url(#wx)"/></g><g class="sr"><path d="M80 52 C90 52 98 60 98 70 C98 80 90 88 80 88 L80 52Z" fill="url(#wx)"/></g>
      <circle cx="80" cy="70" r="13.5" fill="none" stroke="#7d0f1f" stroke-opacity=".5" stroke-width="1.2"/>
      <path d="M80 77 C72 71 74 65 78 67 L80 69 L82 67 C86 65 88 71 80 77Z" fill="#ff9aa8" fill-opacity=".85" stroke="#7d0f1f" stroke-opacity=".5" stroke-width=".6" transform="translate(0 -1) scale(1)"/></g>`;
  const envSvg = () => `<svg viewBox="0 0 160 110"><defs><radialGradient id="wx" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff5a6e"/><stop offset=".6" stop-color="#c2182f"/><stop offset="1" stop-color="#7d0f1f"/></radialGradient>
    <linearGradient id="ev" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9d2a0"/><stop offset="1" stop-color="#cfae6f"/></linearGradient></defs>
    <rect x="6" y="14" width="148" height="88" rx="4" fill="url(#ev)" stroke="#a9843f" stroke-width="1.2"/>
    <path d="M6 16 L80 66 L154 16" fill="#dcc08a" stroke="#a9843f" stroke-width="1.2"/><path d="M6 100 L62 58 M154 100 L98 58" stroke="#a9843f" stroke-width="1" fill="none"/>
    <path d="M10 62 C50 70 110 70 150 62" stroke="#6b4a1f" stroke-width="1.4" fill="none" stroke-dasharray="3 2" opacity=".8"/>${WAX}</svg>`;
  const jag = (el0) => { const n = 26, p = []; const j = () => (Math.random()*1.6).toFixed(2);
    for (let i = 0; i <= n; i++) p.push(`${(i/n*100).toFixed(1)}% ${j()}%`);
    for (let i = 1; i < n; i++) p.push(`${(100 - Math.random()*1.6).toFixed(2)}% ${(i/n*100).toFixed(1)}%`);
    for (let i = n; i >= 0; i--) p.push(`${(i/n*100).toFixed(1)}% ${(100 - Math.random()*1.6).toFixed(2)}%`);
    for (let i = n - 1; i > 0; i--) p.push(`${j()}% ${(i/n*100).toFixed(1)}%`);
    el0.style.clipPath = `polygon(${p.join(",")})`; };
  const overlay = () => { const o = el("div","jov"), st = el("div","jstage"); o.append(st); document.body.append(o); return {o, st}; };

  function writeNote(st0, done){
    const {o, st} = overlay();
    const wrap = el("div","jpw"), pa = el("div","parch"), ta = el("textarea"); ta.maxLength = 300; ta.placeholder = t("jr_ph");
    pa.append(ta); wrap.append(pa); jag(pa);
    const env = el("div","penv"); env.innerHTML = envSvg();
    const go = el("button","",t("jr_seal")), x = el("button","alt","✕"), err = el("small");
    st.append(wrap, env, go, x); setTimeout(() => ta.focus(), 100);
    x.onclick = () => o.remove();
    go.onclick = async () => {
      if (!ta.value.trim()) return;
      go.disabled = true; x.remove();
      try { await rpc("jar_add", {p_body: ta.value}); } catch(e){ go.disabled = false; st.append(x);
        err.textContent = String(e.message||"").includes("TOO_SOON") ? t("jr_write_in").replace("{t}", "…") : t("jr_fail"); st.append(err); return; }
      go.remove(); ta.blur(); st.classList.add("fold"); await wait(1100); st.classList.add("stamp"); await wait(700);
      st.classList.add("fly"); await wait(900); o.remove(); done();
    };
  }
  async function readNote(id){
    const {o, st} = overlay();
    const env = el("div","penv"); env.style.opacity = 1; env.style.transform = "translate(-50%,-50%)"; env.style.position = "relative"; env.style.left = "auto"; env.style.top = "auto"; env.style.width = "260px"; env.innerHTML = envSvg();
    st.append(env); await wait(500); st.classList.add("crack");
    let n; try { n = await rpc("jar_read_note", {p_id: id}); } catch(e){ o.remove(); return false; }
    await wait(650); env.remove();
    const pa = el("div","parch"), tx = el("div","ptxt"); tx.textContent = n.body; pa.append(tx);
    pa.append(el("small","", (n.mine ? t("jr_from_me") : t("jr_from").replace("{n}", couple.partner_name)) + " · " + new Date(n.at).toLocaleDateString(lang)));
    if (n.both) pa.append(el("small","",t("jr_both")));
    const wrap = el("div","jpw"); wrap.append(pa); jag(pa); st.classList.add("unfold"); st.append(wrap);
    const x = el("button","",t("jr_close")); st.append(x); await new Promise(r => x.onclick = r); o.remove(); return true;
  }

  window.showJar = async function(){
    back = showHome;
    screen(t("jr_t"), `<div class="page"><div class="jarbox" id="jarbox"></div><div id="jnote" class="jnote"></div>
      <button id="jwrite"></button><div id="jplus" class="jnote"></div><div id="jenvs" class="jenvs"></div><div id="jhist" class="jhist"></div></div>`,
      `<button id="back" class="ico" aria-label="${t("back")}">${t("back")}</button>`);
    $("back").onclick = showHome;
    let st = null, lastNew = null, tick = null;
    const paint = () => {
      const ids = st.notes.map(n => n.id);
      $("jarbox").innerHTML = jarSvg(ids, lastNew);
      $("jwrite").textContent = t("jr_write").replace("{d}", st.days); $("jwrite").classList.toggle("alt", st.write_wait > 0);
      $("jnote").textContent = !st.notes.length ? t("jr_empty") : "";
      $("jplus").textContent = !st.perk || (typeof plusLocked === "function" && plusLocked()) ? t("jr_plus") : t("jr_hint").replace("{d}", st.days);
      const box = $("jenvs"); box.replaceChildren();
      st.notes.forEach(n => {
        const b = el("button","jenv " + (n.wait > 0 ? "wait" : "ready")); b.innerHTML = envSvg();
        b.append(el("span","", n.mine ? t("jr_from_me") : t("jr_from").replace("{n}", couple.partner_name)),
                 el("small","", n.wait > 0 ? t("jr_wait").replace("{t}", fmt(n.wait)) : t("jr_ready")));
        b.onclick = async () => { if (n.wait > 0) return; if (await readNote(n.id)) { await load(); hist(); } };
        box.append(b);
      });
    };
    const load = async () => { st = await rpc("jar_state"); paint(); };
    const hist = async () => {
      const rows = await rpc("jar_history"), box = $("jhist"); if (!box) return; box.replaceChildren();
      if (rows && rows.length){ box.append(el("b","",t("jr_old"))); rows.forEach(r => { const d = el("div","row"); d.textContent = r.body;
        d.append(el("small","", (r.mine ? t("jr_from_me") : t("jr_from").replace("{n}", couple.partner_name)) + " · " + new Date(r.at).toLocaleDateString(lang))); box.append(d); }); }
    };
    try { await load(); hist(); } catch(e){ $("jnote").textContent = t("jr_fail"); return; }
    $("jwrite").onclick = () => {
      if (st.write_wait > 0) return void ($("jnote").textContent = t("jr_write_in").replace("{t}", fmt(st.write_wait)));
      writeNote(st, async () => { if (!$("jarbox")) return; await load(); lastNew = st.notes.filter(n => n.mine).pop().id; paint(); toast(t("jr_sent"), ()=>{}); });
    };
    tick = setInterval(() => { if (!$("jarbox")) return clearInterval(tick); st.notes.forEach(n => n.wait = Math.max(0, n.wait - 30)); st.write_wait = Math.max(0, st.write_wait - 30); paint(); }, 30000);
  };

  // mini jar next to the corner gift on the home screen
  const open = window.showHome;
  window.showHome = function(){
    open.apply(this, arguments);
    const side = $("sideL"); if (!side || $("jar_mini")) return;
    const b = el("button","", ""); b.id = "jar_mini"; b.onclick = showJar; b.setAttribute("aria-label", t("jr_t")); side.append(b);
    let tok = null, alive = true;
    const refresh = async () => { try { const s = await rpc("jar_state"); if (!b.isConnected) return;
      b.innerHTML = jarSvg(s.notes.map(n => n.id), null, 6); b.classList.toggle("ready", s.notes.some(n => n.wait === 0)); } catch(e){} };
    refresh();
    (async function loop(){ let n = 0;
      while (b.isConnected){ await wait(4000); if (!b.isConnected) break;
        try { const p = await window.__pulse(); const t2 = p && p.jar != null ? String(p.jar) : null; if (++n % 15 === 0 || t2 === null || t2 !== tok){ tok = t2; await refresh(); } } catch(e){} } })();
  };
})();
