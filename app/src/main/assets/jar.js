/* Love jar (couple mode): glass jar full of small scrolls tied with heart ribbons. */
Object.assign(T.ar, {jr_t:"مرطبان الحب", jr_card:"🫙 مرطبان الحب", jr_write:"✍️ اكتب رسالة", jr_open:"🫙 افتح المرطبان",
  jr_write_in:"بتقدر تكتب رسالة جديدة بعد {t}", jr_open_in:"بتقدر تفتح المرطبان بعد {t}", jr_nonew:"ما في رسائل جديدة من {n} بعد",
  jr_ph:"اكتب رسالة حب صغيرة…", jr_send:"حطها بالمرطبان", jr_sent:"انحطت بالمرطبان 💌", jr_fail:"ما انحفظت، جرب مرة تانية",
  jr_new:"رسائل {n} الجديدة", jr_old:"الرسائل يلي فتحتها", jr_empty:"المرطبان فاضي، اكتب أول رسالة 💗",
  jr_plus:"Duvy+ 💎 رسالة كل يوم وفتح المرطبان كل أسبوع", jr_wait:"في رسائل من {n} بانتظارك", jr_d:"{n} يوم", jr_h:"{n} ساعة", jr_m:"{n} دقيقة", jr_close:"إغلاق"});
Object.assign(T.en, {jr_t:"Love jar", jr_card:"🫙 Love jar", jr_write:"✍️ Write a note", jr_open:"🫙 Open the jar",
  jr_write_in:"You can write a new note in {t}", jr_open_in:"You can open the jar in {t}", jr_nonew:"No new notes from {n} yet",
  jr_ph:"Write a little love note…", jr_send:"Put it in the jar", jr_sent:"Added to the jar 💌", jr_fail:"Could not save, try again",
  jr_new:"New notes from {n}", jr_old:"Notes you opened", jr_empty:"The jar is empty, write the first note 💗",
  jr_plus:"Duvy+ 💎 a note every day and open the jar every week", jr_wait:"{n} left notes waiting for you", jr_d:"{n} d", jr_h:"{n} h", jr_m:"{n} min", jr_close:"Close"});

(() => {
  const css = document.createElement("style");
  css.textContent = `
  .jarbox{display:flex;justify-content:center;padding:4px 0}
  .jarbox svg{width:min(66vw,250px);height:auto;overflow:visible;filter:drop-shadow(0 10px 14px #0003)}
  .jarbox .bob{animation:jbob 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes jbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}
  .jarbox .spark{animation:jtw 2.6s ease-in-out infinite}
  @keyframes jtw{0%,100%{opacity:.15}50%{opacity:1}}
  .jarbox .lid{transition:transform .55s cubic-bezier(.3,1.4,.5,1);transform-box:fill-box;transform-origin:center}
  .jarbox.lift .lid{transform:translateY(-22px) rotate(-10deg)}
  .jarbox .drop{animation:jdrop .8s cubic-bezier(.3,1.3,.5,1) both}
  @keyframes jdrop{from{transform:translateY(-120px);opacity:0}to{transform:none;opacity:1}}
  .jrow{display:flex;gap:8px}.jrow button{flex:1}
  .jnote{text-align:center;font-size:13px;opacity:.85;margin:2px 0}
  .scrollcard{position:relative;margin:10px 4px;padding:34px 22px 14px;color:#5a3b1a;font-size:16px;line-height:1.7;text-align:center;border-radius:6px;
    background:linear-gradient(#fff4d8,#f4dcae);box-shadow:0 4px 10px #0003,inset 0 0 18px #c9964a55;white-space:pre-wrap;word-break:break-word}
  .scrollcard::before,.scrollcard::after{content:"";position:absolute;left:-8px;right:-8px;height:14px;border-radius:8px;background:linear-gradient(#f1d49b,#d9b073);box-shadow:0 2px 4px #0003}
  .scrollcard::before{top:-8px}.scrollcard::after{bottom:-8px}
  .scrollcard .rib{position:absolute;left:0;right:0;top:6px;height:13px;background:#ff5f9e url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='18' height='13'><path d='M9 10 C3 6 5 2 9 4.6 C13 2 15 6 9 10Z' fill='white' fill-opacity='.85'/></svg>") repeat-x center;box-shadow:0 1px 3px #0003;z-index:1}
  .scrollcard .hrt{position:absolute;top:-2px;inset-inline-start:calc(50% - 14px);font-size:26px;z-index:2;line-height:28px;text-align:center;width:28px;filter:drop-shadow(0 2px 2px #0004)}
  .scrollcard .txt{position:relative;z-index:0;padding:0 4px}
  .scrollcard small{display:block;margin-top:8px;font-size:11px;opacity:.6}
  .pills{display:flex;gap:8px}.pills>button{flex:1;min-width:0}
  html[data-dark] .jarbox svg{filter:drop-shadow(0 10px 18px #0009)}`;
  document.head.append(css);

  const fmt = s => { const d = Math.floor(s/86400), h = Math.floor(s%86400/3600), m = Math.max(1, Math.ceil(s%3600/60));
    return d >= 1 ? t("jr_d").replace("{n}", d + (h ? "+" : "")) : h >= 1 ? t("jr_h").replace("{n}", h) : t("jr_m").replace("{n}", m); };
  const rnd = (id, k) => { let x = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const NS = "http://www.w3.org/2000/svg";

  function jarSvg(ids, lastNew){
    const sc = ids.map((id, i) => {
      const row = Math.floor(i / 3), col = i % 3;
      const x = 58 + col * 52 + (rnd(id,1) - .5) * 14, y = 246 - row * 19 + (rnd(id,2) - .5) * 4, r = (rnd(id,3) - .5) * 50;
      const d = (i * .37).toFixed(2);
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(1.15)"><g class="${id === lastNew ? "drop" : "bob"}" style="animation-delay:-${d}s"><use href="#scr"/></g></g>`;
    }).join("");
    return `<svg viewBox="0 0 220 290" role="img" aria-label="jar">
  <defs>
    <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#cfe9ff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
    <linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#efd3a0"/></linearGradient>
    <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stop-color="#b9842c"/><stop offset=".45" stop-color="#ffe9a0"/><stop offset="1" stop-color="#a8741f"/></linearGradient>
    <clipPath id="inside"><path d="M72 62 C72 76 28 84 28 116 L28 234 C28 256 42 264 62 264 L158 264 C178 264 192 256 192 234 L192 116 C192 84 148 76 148 62 Z"/></clipPath>
    <g id="scr">
      <rect x="-23" y="-8" width="46" height="16" rx="3" fill="url(#pa)" stroke="#c9964a" stroke-width=".6"/>
      <ellipse cx="-23" cy="0" rx="4" ry="8.4" fill="#ecd09a" stroke="#c9964a" stroke-width=".7"/><ellipse cx="-23" cy="0" rx="1.6" ry="4.4" fill="none" stroke="#b9843c" stroke-width=".6"/>
      <ellipse cx="23" cy="0" rx="4" ry="8.4" fill="#ecd09a" stroke="#c9964a" stroke-width=".7"/><ellipse cx="23" cy="0" rx="1.6" ry="4.4" fill="none" stroke="#b9843c" stroke-width=".6"/>
      <rect x="-3.6" y="-9" width="7.2" height="18" rx="1" fill="#ff5f9e"/><rect x="-1" y="-9" width="2" height="18" fill="#ffb3d1" opacity=".7"/>
      <path d="M0 2.6 C-4.4 -1.4 -2.2 -5 0 -2.6 C2.2 -5 4.4 -1.4 0 2.6Z" transform="translate(0 .4) scale(1.05)" fill="#fff"/>
    </g>
  </defs>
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
    <path class="spark" d="M206 150 l1.6 5 5 1.6 -5 1.6 -1.6 5 -1.6 -5 -5 -1.6 5 -1.6z" style="animation-delay:-1.4s"/>
    <path class="spark" d="M16 200 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4z" style="animation-delay:-2s"/></g>
</svg>`;
  }
  const card = (txt, at) => { const c = el("div","scrollcard"); c.append(el("span","rib"), el("span","hrt","💗")); const d = el("div","txt"); d.textContent = txt; c.append(d);
    if (at) c.append(el("small","", new Date(at).toLocaleDateString(lang))); return c; };

  window.showJar = async function(){
    back = showHome;
    screen(t("jr_t"), `<div class="page"><div class="jarbox" id="jarbox"></div><div id="jnote" class="jnote"></div>
      <div class="jrow"><button id="jwrite"></button><button id="jopen"></button></div><div id="jplus" class="jnote"></div><div id="jold"></div></div>`,
      `<button id="back" class="ico" aria-label="${t("back")}">${t("back")}</button>`);
    $("back").onclick = showHome;
    let st = null, lastNew = null;
    const paint = () => {
      $("jarbox").innerHTML = jarSvg(st.inside, lastNew);
      $("jwrite").textContent = t("jr_write"); $("jopen").textContent = t("jr_open");
      $("jwrite").classList.toggle("alt", st.write_wait > 0); $("jopen").classList.toggle("alt", st.open_wait > 0);
      $("jnote").textContent = !st.inside.length ? t("jr_empty") : st.unread > 0 ? t("jr_wait").replace("{n}", couple.partner_name) : "";
      $("jplus").textContent = !st.perk || (typeof plusLocked === "function" && plusLocked()) ? t("jr_plus") : "";
    };
    const load = async () => { st = await rpc("jar_state"); paint(); };
    const old = async () => {
      const rows = await rpc("jar_read"); const box = $("jold"); if (!box) return; box.replaceChildren();
      if (rows && rows.length){ box.append(el("b","",t("jr_old"))); rows.forEach(r => box.append(card(r.body, r.at))); }
    };
    try { await load(); old(); } catch(e){ $("jnote").textContent = t("jr_fail"); return; }
    $("jwrite").onclick = () => {
      if (st.write_wait > 0) return void ($("jnote").textContent = t("jr_write_in").replace("{t}", fmt(st.write_wait)));
      const {pop, card: pc} = popup(); const ta = el("textarea"); ta.rows = 4; ta.maxLength = 300; ta.placeholder = t("jr_ph");
      const go = el("button","",t("jr_send")), x = el("button","alt","✕"); x.onclick = () => pop.remove();
      pop.onclick = e => { if (e.target === pop) pop.remove(); };
      go.onclick = () => run(go, async () => {
        if (!ta.value.trim()) return;
        try { await rpc("jar_add", {p_body: ta.value}); } catch(e){ throw new Error(String(e.message||"").includes("TOO_SOON") ? t("jr_write_in").replace("{t}", "…") : t("jr_fail")); }
        pop.remove(); await load(); lastNew = st.inside[st.inside.length-1]; paint(); toast(t("jr_sent"), ()=>{});
      });
      pc.append(el("b","",t("jr_t")), ta, go, x); ta.focus();
    };
    $("jopen").onclick = e => {
      if (st.open_wait > 0) return void ($("jnote").textContent = t("jr_open_in").replace("{t}", fmt(st.open_wait)));
      run(e.target, async () => {
        let rows; try { rows = await rpc("jar_open"); } catch(x){ throw new Error(String(x.message||"").includes("TOO_SOON") ? t("jr_open_in").replace("{t}", "…") : t("jr_fail")); }
        if (!rows || !rows.length){ $("jnote").textContent = t("jr_nonew").replace("{n}", couple.partner_name); return; }
        $("jarbox").classList.add("lift"); await new Promise(r => setTimeout(r, 650));
        const {pop, card: pc} = popup(); pop.onclick = ev => { if (ev.target === pop) pop.remove(); };
        pc.style.maxHeight = "78vh"; pc.style.overflow = "auto";
        pc.append(el("b","",t("jr_new").replace("{n}", couple.partner_name)));
        rows.forEach(r => pc.append(card(r.body, r.at)));
        const x = el("button","alt",t("jr_close")); x.onclick = () => pop.remove(); pc.append(x);
        await load(); old();
      });
    };
  };

  // two pills on the home screen: daily question + jar
  const open = window.showHome;
  window.showHome = function(){
    open.apply(this, arguments);
    const dq = $("dq_btn"), g = $("grid"); if (!g || $("jar_btn")) return;
    const b = el("button","alt",t("jr_card")); b.id = "jar_btn"; b.onclick = showJar;
    const row = el("div","pills"); (dq || g).before(row);
    if (dq) row.append(dq); row.append(b);
    rpc("jar_state").then(s => { if (document.body.contains(b) && s.unread > 0 && s.open_wait === 0) b.textContent = t("jr_card") + " •"; }).catch(()=>{});
  };
})();

{ const st = document.createElement("style"); st.textContent = "#dq_btn,#jar_btn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;padding:6px 8px !important}"; document.head.append(st); }
