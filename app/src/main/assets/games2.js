// 0.15: حجرة ورقة مقص، طرة ونقش، وأمثلة في «بتعرفني؟»
Object.assign(T.ar, {g_rps:"حجرة ورقة مقص", g_coin:"طرة نقش",
  rps_rock:"حجرة", rps_paper:"ورقة", rps_scissors:"مقص", rps_pick:"اختار بالسر", rps_won:"فزت 🎉", rps_lost:"فاز {n} 💐", rps_draw:"تعادل 🤝",
  rps_you:"إنت", need_online:"هاي اللعبة بتنلعب لما يكون {n} داخل التطبيق هلق", rps_wait:"{n} عم يختار…", rps_again:"جولة جديدة",
  coin_call:"اختار وجه العملة", heads:"طرة", tails:"نقش", coin_won:"ربحت 🎉", coin_lost:"ربح {n} 💐", coin_fell:"طلعت", coin_called:"اختار", coin_again:"ارمي من جديد", coin_throw:"ارمي العملة",
  k_ex:"مثال:", k_ex_q:"مثال: شو لوني المفضل؟", k_ex_a:"مثال: الأزرق"});
Object.assign(T.en, {g_rps:"Rock paper scissors", g_coin:"Heads or tails",
  rps_rock:"Rock", rps_paper:"Paper", rps_scissors:"Scissors", rps_pick:"Choose secretly", rps_won:"You won 🎉", rps_lost:"{n} won 💐", rps_draw:"Draw 🤝",
  rps_you:"You", need_online:"This game is played when {n} is in the app right now", rps_wait:"{n} is choosing…", rps_again:"New round",
  coin_call:"Call it", heads:"Heads", tails:"Tails", coin_won:"You won 🎉", coin_lost:"{n} won 💐", coin_fell:"It landed on", coin_called:"called", coin_again:"Flip again", coin_throw:"Flip the coin",
  k_ex:"Example:", k_ex_q:"Example: What's my favourite colour?", k_ex_a:"Example: Blue"});
GAMES.push("rps", "coin");
Object.assign(GAME_ICON, {rps:"✊", coin:"🪙"});

// أمثلة جواب لكل سؤال جاهز (بنفس ترتيب IDEAS)
const IDEA_EX = {
  ar:["مجدّرة","الأزرق","اسطنبول","الصوت العالي","ضحكتك","فيروز","بسكت وبكتب","السهرة عالبحر"],
  en:["Lasagna","Blue","Istanbul","Loud noise","Your smile","Fairuz","I go quiet and write","The night by the sea"]
};
VIEWS.know = function(body, r, send, start){
  if (r && r.turn){
    body.append(box(el("small","",nameOf(r.starter)), el("b","",r.state.q)));
    if (r.state.guess) body.append(box(el("small","",t("k_said")), el("div","",r.state.guess)));
    if (r.turn!==session.uid) return body.append(el("p","",theirTurn()));
    if (r.starter!==session.uid){
      const guess = input(t("k_guess"), 200);
      body.append(guess, button(t("g_send"), "", b => { if (guess.value.trim()) send(b, r.id, {guess:guess.value}); }));
    } else {
      body.append(box(el("small","",t("k_real")), el("div","",r.secret.a)),
        button(t("k_right"), "", b => send(b, r.id, {ok:true})), button(t("k_wrong"), "alt", b => send(b, r.id, {ok:false})));
    }
    return;
  }
  if (r) body.append(box(el("b","",r.state.q), el("div","",t("k_said")+": "+r.state.guess),
    el("div","",t("k_real")+": "+r.secret.a), el("div","count",t(r.state.ok ? "k_won" : "k_lost"))));
  const q = input(t("k_ex_q"), 200), a = input(t("k_ex_a"), 200), ideas = el("select");
  [t("k_ideas"), ...(IDEAS[lang]||IDEAS.en)].forEach((x, i) => { const o = el("option","",x); o.value = i ? x : ""; o.dataset.i = i - 1; ideas.append(o); });
  ideas.onchange = ()=>{
    const i = Number(ideas.selectedOptions[0].dataset.i);
    if (i >= 0){ q.value = (IDEAS[lang]||IDEAS.en)[i]; a.value = ""; a.placeholder = t("k_ex") + " " + (IDEA_EX[lang]||IDEA_EX.en)[i]; }
  };
  body.append(el("b","",t("k_ask")), ideas, q, a,
    button(t("g_send"), "", b => { if (q.value.trim() && a.value.trim()) start(b, {q:q.value.trim(), a:a.value.trim()}); }));
};

// ===== رموز ثلاثية الأبعاد =====
const RPS_ART = {
  rock: `<svg viewBox="0 0 100 100"><defs><radialGradient id="rk1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d9dde3"/><stop offset=".55" stop-color="#8d95a1"/><stop offset="1" stop-color="#4a505b"/></radialGradient><linearGradient id="rk2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <ellipse cx="50" cy="90" rx="34" ry="6" fill="#000" opacity=".25"/>
    <path d="M14 62L22 34L44 18L72 22L90 44L86 74L62 86L30 84Z" fill="url(#rk1)"/>
    <path d="M22 34L44 18L72 22L62 44L38 48Z" fill="#c9ced6" opacity=".75"/><path d="M62 44L72 22L90 44L86 74L66 70Z" fill="#59606c" opacity=".6"/><path d="M38 48L62 44L66 70L62 86L30 84L14 62Z" fill="#6b7380" opacity=".45"/>
    <path d="M22 34L44 18L72 22" stroke="url(#rk2)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 84L62 86L86 74" stroke="#2c3038" stroke-width="2" opacity=".5" fill="none"/></svg>`,
  paper: `<svg viewBox="0 0 100 100"><defs><linearGradient id="pp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d5dcea"/></linearGradient><linearGradient id="pp2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9c4da"/><stop offset="1" stop-color="#f2f5fb"/></linearGradient></defs>
    <ellipse cx="52" cy="92" rx="32" ry="5" fill="#000" opacity=".25"/>
    <path d="M24 10L66 6L78 20L76 86L26 90Z" fill="url(#pp1)" stroke="#aeb9d1" stroke-width="1.500"/><path d="M66 6L78 20L64 22Z" fill="url(#pp2)" stroke="#aeb9d1" stroke-width="1.500"/>
    <g stroke="#9db0d6" stroke-width="2.600" stroke-linecap="round"><path d="M34 36h34M34 48h34M34 60h34M34 72h20"/></g><path d="M24 10L26 90" stroke="#fff" stroke-width="3" opacity=".8"/></svg>`,
  scissors: `<svg viewBox="0 0 100 100"><defs><linearGradient id="sc1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".5" stop-color="#aeb6c4"/><stop offset="1" stop-color="#6d7584"/></linearGradient><linearGradient id="sc2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset="1" stop-color="#b3202a"/></linearGradient></defs>
    <ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity=".25"/>
    <path d="M46 52L18 8Q14 4 20 5L56 44Z" fill="url(#sc1)" stroke="#6d7584" stroke-width="1.200"/><path d="M54 52L82 8Q86 4 80 5L44 44Z" fill="url(#sc1)" stroke="#6d7584" stroke-width="1.200"/>
    <circle cx="50" cy="50" r="5" fill="#59606c"/><circle cx="49" cy="49" r="2" fill="#fff" opacity=".7"/>
    <ellipse cx="32" cy="76" rx="14" ry="16" fill="none" stroke="url(#sc2)" stroke-width="9" transform="rotate(20 32 76)"/><ellipse cx="68" cy="76" rx="14" ry="16" fill="none" stroke="url(#sc2)" stroke-width="9" transform="rotate(-20 68 76)"/>
    <path d="M26 64q4-6 10-6" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".6" fill="none"/></svg>`
};
const COIN_ART = kind => `<svg viewBox="0 0 120 120"><defs><radialGradient id="cn1" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#f0b429"/><stop offset="1" stop-color="#9a6a0c"/></radialGradient><linearGradient id="cn2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#b57f10"/></linearGradient></defs>
  <circle cx="60" cy="60" r="56" fill="url(#cn1)" stroke="#8a5d08" stroke-width="3"/><circle cx="60" cy="60" r="46" fill="none" stroke="url(#cn2)" stroke-width="3" stroke-dasharray="3 4"/><circle cx="60" cy="60" r="40" fill="url(#cn2)" opacity=".5"/>
  ${kind==="heads"
   ? `<path d="M60 26l9 20 22 2-17 15 5 22-19-12-19 12 5-22-17-15 22-2z" fill="#fff4c6" stroke="#9a6a0c" stroke-width="2.500" stroke-linejoin="round"/><path d="M60 31l6 15" stroke="#f0b429" stroke-width="2"/>`
   : `<g fill="none" stroke="#fff4c6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M38 78c0-20 10-34 22-34s22 14 22 34"/><path d="M48 78c0-12 5-20 12-20s12 8 12 20"/><circle cx="60" cy="40" r="5" fill="#fff4c6" stroke="none"/></g><path d="M34 84h52" stroke="#9a6a0c" stroke-width="3" stroke-linecap="round"/>`}
  <path d="M22 36q14-22 40-24" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/></svg>`;

const css3 = document.createElement("style");
css3.textContent = `
.rps-row{display:flex;gap:10px;justify-content:center;margin:8px 0}
button.rps-btn{flex:1;max-width:112px;aspect-ratio:1/1.12;padding:8px 4px 6px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(160deg,#ffffff,#e9edf6);color:var(--ink);box-shadow:0 8px 0 #c7cfe0,0 12px 18px #0003;border:1px solid #fff;transition:transform .12s,box-shadow .12s}
button.rps-btn:active:not(:disabled){transform:translateY(6px);box-shadow:0 2px 0 #c7cfe0,0 4px 8px #0003}
button.rps-btn svg{width:76%;height:auto;filter:drop-shadow(0 4px 3px #0004)}
button.rps-btn small{font-weight:700;font-size:12px;color:#3a2f55}
button.rps-btn:disabled{opacity:.5;filter:grayscale(.4)}
.rps-reveal{display:flex;align-items:center;justify-content:center;gap:12px;margin:8px 0}
.rps-reveal>div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;font-weight:700;flex:1}
.rps-reveal svg{width:96px;height:96px;filter:drop-shadow(0 6px 5px #0004);animation:rpsIn .7s cubic-bezier(.2,1.4,.4,1) both}
.rps-reveal>div:last-child svg{animation-delay:.25s}
.rps-reveal .vs{flex:0;font-size:20px;opacity:.6}
.rps-win svg{animation:rpsIn .7s both,rpsWin 1s .8s ease-in-out 2}
@keyframes rpsIn{from{transform:translateY(-60px) scale(.3) rotate(-30deg);opacity:0}}
@keyframes rpsWin{50%{transform:scale(1.18) rotate(6deg)}}
.coin-stage{perspective:700px;filter:drop-shadow(0 12px 8px #0004);height:150px;display:flex;align-items:center;justify-content:center;margin:6px 0}
.coin{width:120px;height:120px;position:relative;transform-style:preserve-3d}
.coin>div{position:absolute;inset:0;backface-visibility:hidden}
.coin .back{transform:rotateY(180deg)}
.coin.spin{animation:coinSpin 1.7s cubic-bezier(.3,.6,.4,1) both}
.coin.tails-up{transform:rotateY(180deg)}
@keyframes coinSpin{from{transform:translateY(0) rotateY(0)}30%{transform:translateY(-70px) rotateY(720deg)}to{transform:translateY(0) rotateY(var(--end))}}
.coin-stage+div .huge{font-size:30px}.coin-row{display:flex;gap:10px;justify-content:center}.coin-row button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 14px}
.coin-row svg{width:56px;height:56px;filter:drop-shadow(0 3px 3px #0004)}
`;
document.head.append(css3);

const RPS = ["rock", "paper", "scissors"];
const rpsPicker = (onPick, enabled = true) => {
  const row = el("div","rps-row");
  RPS.forEach(k => { const b = el("button","rps-btn"); b.innerHTML = RPS_ART[k] + `<small>${t("rps_"+k)}</small>`; b.disabled = !enabled; b.onclick = ()=>onPick(b, k); row.append(b); });
  return row;
};
const needOnline = ()=>el("p","count", t("need_online").replace("{n}", couple.partner_name));

VIEWS.rps = function(body, r, send, start){
  if (r && r.turn){
    if (r.turn===session.uid){
      body.append(el("b","",t("rps_pick")), rpsPicker((b, k) => send(b, r.id, {choice:k})));
    } else {
      body.append(el("p","", t("rps_wait").replace("{n}", couple.partner_name)));
      const wait = el("div","rps-reveal"), mine = el("div"), q = el("div");
      mine.innerHTML = RPS_ART[r.secret.choice] + `<span>${t("rps_you")}</span>`; q.innerHTML = `<span style="font-size:70px">❓</span><span>${couple.partner_name}</span>`;
      wait.append(mine, el("span","vs","VS"), q); body.append(wait);
    }
    return;
  }
  if (r){
    const meStarter = r.starter===session.uid, theirs = meStarter ? r.state.choice : r.secret.choice, mine = meStarter ? r.secret.choice : r.state.choice;
    const won = r.winner===session.uid, draw = r.state.result==="draw";
    const row = el("div","rps-reveal"), a = el("div",won?"rps-win":""), b2 = el("div",(!won && !draw)?"rps-win":"");
    a.innerHTML = RPS_ART[mine] + `<span>${t("rps_you")}</span>`; b2.innerHTML = RPS_ART[theirs] + `<span>${couple.partner_name}</span>`;
    row.append(a, el("span","vs","VS"), b2);
    body.append(row, el("div","huge", draw ? t("rps_draw") : won ? t("rps_won") : t("rps_lost").replace("{n}", couple.partner_name)));
  }
  if (!partnerOnline) return body.append(needOnline());
  body.append(el("b","",t(r ? "rps_again" : "rps_pick")), rpsPicker((b, k) => start(b, {choice:k})));
};

VIEWS.coin = function(body, r, send, start){
  const stage = el("div","coin-stage"), coin = el("div","coin");
  const f = el("div"), bk = el("div","back"); f.innerHTML = COIN_ART("heads"); bk.innerHTML = COIN_ART("tails"); coin.append(f, bk); stage.append(coin);
  const res = el("div"); res.style.cssText = "display:flex;flex-direction:column;gap:8px";
  body.append(stage, res);
  if (r){
    const end = r.state.result==="heads" ? 0 : 180, key = "coin-"+r.id;
    let fresh = false; try { fresh = !localStorage.getItem(key); localStorage.setItem(key, "1"); } catch(e){}
    coin.style.setProperty("--end", (end + 1440) + "deg");
    if (fresh) coin.classList.add("spin"); else coin.style.transform = `rotateY(${end}deg)`;
    const won = r.winner===session.uid, starterName = r.starter===session.uid ? t("rps_you") : couple.partner_name;
    const show = ()=>res.append(el("div","card", `${starterName} ${t("coin_called")}: ${t(r.state.call)}`), el("div","huge", `${t("coin_fell")} ${t(r.state.result)} — ` + (won ? t("coin_won") : t("coin_lost").replace("{n}", couple.partner_name))));
    if (fresh) setTimeout(()=>{ if (body.isConnected) show(); }, 1750); else show();
    body.append(el("b","",t("coin_again")));
  } else body.append(el("b","",t("coin_call")));
  const row = el("div","coin-row");
  ["heads","tails"].forEach(side => {
    const b = el("button","alt"); b.innerHTML = COIN_ART(side) + `<b>${t(side)}</b>`; b.onclick = ()=>start(b, {call:side}); row.append(b);
  });
  body.append(row);
};
