// 0.27: ألعاب جماعية للأصدقاء (2 إلى 4 لاعبين). القواعد عند العميل والحالة بالسيرفر بإصدار لمنع التعارض
Object.assign(T.ar, {"fg_players": "مين عم يلعب؟", "fg_wait": "عم ننتظر {n}", "fg_end": "أنهِ اللعبة", "fg_skip": "تخطَّ {n}", "fg_win": "الفائز", "fg_nobody": "ما حدا", "fg_chose": "اختار", "fg_score": "النتيجة", "fg_open": "في لعبة شغالة", "fg_need": "اختر صديقاً واحداً على الأقل", "fg_resolve": "أظهر النتيجة هلق", "fg_round": "الجولة", "fg_stale": "حدا غيّر اللعبة، جرّب مرة تانية", "fg_over": "انتهت اللعبة", "fg_right": "الإجابات الصحيحة"});
Object.assign(T.en, {"fg_players": "Who is playing?", "fg_wait": "Waiting for {n}", "fg_end": "End the game", "fg_skip": "Skip {n}", "fg_win": "Winner", "fg_nobody": "Nobody", "fg_chose": "chose", "fg_score": "Score", "fg_open": "Game in progress", "fg_need": "Pick at least one friend", "fg_resolve": "Show the result now", "fg_round": "Round", "fg_stale": "Someone changed the game, try again", "fg_over": "Game over", "fg_right": "Right answers"});
const FG_KINDS = ["know","pick","guess","dice","rps"], FG_STALE = 12*3600*1000, FG_BEATS = {rock:"scissors", paper:"rock", scissors:"paper"};
const fgNames = ids => ids.map(friendName).join("، ");
const fgStale = g => Date.now() - new Date(g.updated_at).getTime() > FG_STALE;

function showFriendGames(){
  back = showFriendsHome;
  screen(t("games"), `<div class="page" id="fg_list"></div>`, backButton());
  $("back").onclick = showFriendsHome;
  const list = $("fg_list");
  const load = async()=>{
    const rows = await rpc("friend_games_list");
    if (!list.isConnected) return;
    list.replaceChildren();
    FG_KINDS.forEach(kind => {
      const g = rows.find(x => x.kind === kind), mine = g && !g.done && g.players.includes(session.uid);
      const b = el("button","alt", GAME_ICON[kind]+" "+t("g_"+kind)+(mine ? " — "+t("fg_open") : ""));
      b.onclick = ()=>showFriendGame(kind); list.append(b);
    });
  };
  load().catch(fail);
}

async function showFriendGame(kind){
  back = showFriendGames;
  screen(GAME_ICON[kind]+" "+t("g_"+kind), `<div class="page"><div id="fg_body"></div></div>`, backButton());
  $("back").onclick = showFriendGames;
  const body = $("fg_body");
  let g = null, shown = null;
  const sig = ()=>g ? g.version+":"+g.done : "none";
  const fetchGame = async()=>{ g = await rpc("friend_game_get", {p_kind:kind}); };
  const commit = async(state, turn = null, done = false)=>{
    try { await rpc("friend_game_put", {p_id:g.id, p_version:g.version, p_state:state, p_turn:turn, p_done:done}); }
    catch(e){ if (String(e.message||e).includes("STALE")){ await fetchGame(); render(); throw new Error(t("fg_stale")); } throw e; }
    await fetchGame(); render();
  };
  const begin = async(state, players, turn = null)=>{
    await rpc("friend_game_start", {p_kind:kind, p_players:players, p_state:state, p_turn:turn});
    await fetchGame(); render();
  };
  const render = ()=>{
    if (!body.isConnected) return;
    shown = sig();
    body.replaceChildren();
    FG_VIEWS[kind](body, g, {commit:(b,s,tn,d)=>run(b, ()=>commit(s,tn,d)), begin:(b,s,p,tn)=>run(b, ()=>begin(s,p,tn))});
  };
  const poll = async()=>{
    if (!body.isConnected) return;
    try { await fetchGame(); if (sig() !== shown && !(document.activeElement && document.activeElement.tagName === "INPUT")) render(); } catch(e){}
    if (body.isConnected) setTimeout(poll, 3000);
  };
  try { await fetchGame(); render(); } catch(e){ fail(e); }
  setTimeout(poll, 3000);
}

function fgPlayers(){
  const wrap = el("div","card"), picks = new Map();
  wrap.append(el("b","",t("fg_players")));
  friendGroup.members.filter(m => m.id !== session.uid).forEach(m => {
    const lab = el("label"), cb = el("input"); cb.type = "checkbox"; cb.checked = true; picks.set(m.id, cb);
    lab.append(cb, " "+m.name); lab.style.cssText = "display:flex;gap:8px;align-items:center;margin:6px 0"; wrap.append(lab);
  });
  wrap.ids = ()=>[...picks].filter(([,cb]) => cb.checked).map(([id]) => id);
  return wrap;
}
const fgStart = (body, ctl) => {
  const pl = fgPlayers(); body.append(pl);
  return (b, state, turn) => { const ids = pl.ids(); if (!ids.length){ fail(new Error(t("fg_need"))); return; } ctl.begin(b, state, ids, turn); };
};
const fgEnd = (g, ctl, body, state) => {
  if (g.done) return;
  if (g.created_by === session.uid || fgStale(g)) body.append(button(t("fg_end"), "faded", b => ctl.commit(b, state, null, true)));
};
const fgOver = ()=>el("div","count",t("fg_over"));

const FG_VIEWS = {
  know(body, g, ctl){
    if (g && !g.done){
      const s = g.state, asker = s.asker, others = g.players.filter(p => p !== asker);
      body.append(box(el("small","",friendName(asker)), el("b","",s.q)));
      if (session.uid === asker){
        body.append(box(el("small","",t("k_real")), el("div","",s.a)));
        others.forEach(p => {
          const row = box(el("small","",friendName(p)));
          if (s.guesses[p] === undefined) row.append(el("div","",t("fg_wait").replace("{n}", friendName(p))));
          else {
            row.append(el("div","",s.guesses[p]));
            if (s.judged[p] === undefined){
              const judge = ok => b => { const n = structuredClone(s); n.judged[p] = ok; ctl.commit(b, n, null, others.every(o => n.judged[o] !== undefined)); };
              row.append(button(t("k_right"), "", judge(true)), button(t("k_wrong"), "alt", judge(false)));
            } else row.append(el("div","count", s.judged[p] ? "✓" : "✗"));
          }
          body.append(row);
        });
      } else if (s.guesses[session.uid] === undefined){
        const guess = input(t("k_guess"), 200);
        body.append(guess, button(t("g_send"), "", b => { if (!guess.value.trim()) return; const n = structuredClone(s); n.guesses[session.uid] = guess.value.trim(); ctl.commit(b, n); }));
      } else body.append(box(el("small","",t("k_said")), el("div","",s.guesses[session.uid])), el("p","",t("fg_wait").replace("{n}", friendName(asker))));
      fgEnd(g, ctl, body, s);
      return;
    }
    if (g){
      const s = g.state, others = g.players.filter(p => p !== s.asker);
      body.append(fgOver(), box(el("b","",s.q), el("div","",t("k_real")+": "+s.a)));
      others.forEach(p => body.append(box(el("small","",friendName(p)), el("div","",s.guesses[p] === undefined ? "—" : s.guesses[p]), el("div","count", s.judged[p] === undefined ? "" : s.judged[p] ? "✓" : "✗"))));
      body.append(el("div","",t("fg_right")+": "+others.filter(p => s.judged[p]).length+"/"+others.length));
    }
    const startWith = fgStart(body, ctl);
    const q = input(t("k_q"), 200), a = input(t("k_a"), 200), ideas = el("select");
    [t("k_ideas"), ...(IDEAS[lang]||IDEAS.en)].forEach((x, i) => { const o = el("option","",x); o.value = i ? x : ""; ideas.append(o); });
    ideas.onchange = ()=>{ if (ideas.value) q.value = ideas.value; };
    body.append(el("b","",t("k_ask")), ideas, q, a, button(t("g_send"), "", b => {
      if (q.value.trim() && a.value.trim()) startWith(b, {asker:session.uid, q:q.value.trim(), a:a.value.trim(), guesses:{}, judged:{}}); }));
  },

  pick(body, g, ctl){
    if (g && !g.done){
      const s = g.state, left = g.players.filter(p => s.choices[p] === undefined);
      body.append(box(el("b","",s.a+" / "+s.b)));
      if (s.choices[session.uid] === undefined){
        body.append(el("b","",t("p_choose")));
        ["a","b"].forEach(k => body.append(button(s[k], k === "a" ? "" : "alt", b => { const n = structuredClone(s); n.choices[session.uid] = k;
          ctl.commit(b, n, null, g.players.every(p => n.choices[p] !== undefined)); })));
      } else body.append(el("p","",t("fg_wait").replace("{n}", fgNames(left))));
      g.players.forEach(p => body.append(el("small","", friendName(p)+": "+(s.choices[p] === undefined ? "…" : "✓")+"  ")));
      fgEnd(g, ctl, body, s);
      return;
    }
    if (g){
      const s = g.state;
      body.append(fgOver(), box(el("b","",s.a+" / "+s.b)));
      g.players.forEach(p => body.append(el("div","", friendName(p)+": "+(s.choices[p] === undefined ? "—" : s[s.choices[p]]))));
      const vals = Object.values(s.choices), same = vals.length > 1 && vals.every(v => v === vals[0]);
      body.append(el("div","count", t(same ? "p_match" : "p_diff")));
    }
    const startWith = fgStart(body, ctl), card = el("div","card"), pairs = (PAIRS[lang]||PAIRS.en);
    let n = Math.floor(Math.random()*pairs.length);
    const offer = ()=>{
      const [a, b] = pairs[n];
      card.replaceChildren(el("b","",t("p_pick")),
        button(a, "", x => startWith(x, {a, b, choices:{[session.uid]:"a"}})), button(b, "", x => startWith(x, {a, b, choices:{[session.uid]:"b"}})),
        button(t("p_other"), "alt", ()=>{ n = (n+1) % pairs.length; offer(); }));
    };
    offer(); body.append(card);
  },

  guess(body, g, ctl){
    const picture = s => { const i = el("img"); i.src = s.image; i.style.cssText = "width:100%;max-width:340px;align-self:center;border-radius:18px;background:#fff"; return i; };
    const triesOf = (s, p) => s.tries.filter(x => x.by === p).length;
    const triesText = s => t("d_tries")+": "+s.tries.map(x => friendName(x.by)+": "+x.text).join("، ");
    if (g && !g.done){
      const s = g.state, guessers = g.players.filter(p => p !== s.drawer);
      body.append(picture(s), el("div","",triesText(s)));
      if (session.uid === s.drawer) body.append(box(el("small","",t("d_word")), el("div","",s.word)));
      else if (triesOf(s, session.uid) < 3){
        const guess = input(t("d_what"), 30);
        body.append(guess, button(t("g_send"), "", b => {
          const text = guess.value.trim(); if (!text) return;
          const n = structuredClone(s); n.tries.push({by:session.uid, text});
          const hit = text.toLowerCase() === s.word.trim().toLowerCase();
          if (hit) n.solved = session.uid;
          ctl.commit(b, n, null, hit || guessers.every(p => triesOf(n, p) >= 3)); }));
      } else body.append(el("p","",t("fg_wait").replace("{n}", friendName(s.drawer))));
      fgEnd(g, ctl, body, s);
      return;
    }
    if (g){
      const s = g.state;
      body.append(fgOver(), picture(s), box(el("div","count", s.solved ? t("d_won")+" "+friendName(s.solved) : t("d_lost")+" "+s.word), el("div","",triesText(s))));
    }
    const startWith = fgStart(body, ctl), word = input(t("d_word"), 30), pad = el("canvas"), colors = el("div","colors");
    pad.width = pad.height = 400;
    const c = pad.getContext("2d");
    let color = "#111111", drawing = false, used = false;
    const clear = ()=>{ c.fillStyle = "#fff"; c.fillRect(0,0,400,400); used = false; };
    clear();
    const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX-r.left)*400/r.width, (e.clientY-r.top)*400/r.height]; };
    pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); drawing = used = true; c.strokeStyle = color; c.lineWidth = 6; c.lineCap = c.lineJoin = "round"; const [x,y] = at(e); c.beginPath(); c.moveTo(x,y); c.lineTo(x+.1,y); c.stroke(); };
    pad.onpointermove = e => { if (drawing){ const [x,y] = at(e); c.lineTo(x,y); c.stroke(); } };
    pad.onpointerup = pad.onpointercancel = ()=>{ drawing = false; };
    ["#111111","#d50000","#ff9100","#ffd600","#00c853","#304ffe","#aa00ff","#8d5524"].forEach(col => { const dot = button("", "dot", ()=>{ color = col; }); dot.style.background = col; colors.append(dot); });
    body.append(el("b","",t("d_draw")), word, pad, colors, button(t("clear"), "alt", clear), button(t("g_send"), "", b => {
      if (!word.value.trim() || !used){ fail(new Error(t("d_need"))); return; }
      startWith(b, {drawer:session.uid, word:word.value.trim(), image:pad.toDataURL("image/jpeg", .7), tries:[], solved:null}); }));
  },

  dice(body, g, ctl){
    body.append(el("small","",t("dc_rule")));
    if (g){
      const s = g.state, scores = el("div","line");
      g.players.forEach(p => {
        const total = s.scores[p] || 0, bar = el("div","bar"), fill = el("i");
        fill.style.width = Math.min(100, total*2.5)+"%"; bar.append(fill);
        scores.append(box(el("small","",friendName(p)), el("div","face",String(total)), bar));
      });
      body.append(scores);
      if (s.last){ const dice = el("div","dice"); s.last.d.forEach(n => dice.append(die(n))); body.append(el("small","",t("dc_last")+": "+friendName(s.last.by)), dice); }
      if (g.done) body.append(el("div","huge", s.winner === session.uid ? t("dc_win") : t("dc_lose").replace("{n}", friendName(s.winner))));
      else {
        const cur = s.order[s.idx % s.order.length], advance = n => { n.idx = (s.idx + 1) % s.order.length; return n; };
        if (cur === session.uid) body.append(button(t("dc_roll"), "", b => {
          const d = [1+Math.floor(Math.random()*6), 1+Math.floor(Math.random()*6)], n = structuredClone(s);
          n.scores[cur] = (n.scores[cur]||0) + d[0] + d[1]; n.last = {by:cur, d};
          const win = n.scores[cur] >= 40; if (win) n.winner = cur; else advance(n);
          ctl.commit(b, n, win ? null : n.order[n.idx], win); }));
        else {
          body.append(el("p","",t("fg_wait").replace("{n}", friendName(cur))));
          if (fgStale(g) || g.created_by === session.uid) body.append(button(t("fg_skip").replace("{n}", friendName(cur)), "faded", b => { const n = advance(structuredClone(s)); ctl.commit(b, n, n.order[n.idx]); }));
        }
        fgEnd(g, ctl, body, s);
      }
    }
    if (!g || g.done){
      const pl = fgPlayers(); body.append(pl);
      body.append(button(t("dc_start"), g ? "alt" : "", b => {
        const ids = pl.ids(); if (!ids.length){ fail(new Error(t("fg_need"))); return; }
        const order = [session.uid, ...ids];
        ctl.begin(b, {scores:{}, order, idx:0, last:null}, ids, session.uid); }));
    }
  },

  rps(body, g, ctl){
    const resolve = (s, players)=>{
      const n = structuredClone(s), picked = players.filter(p => n.picks[p]), types = [...new Set(picked.map(p => n.picks[p]))];
      let winners = [];
      if (types.length === 2){ const w = FG_BEATS[types[0]] === types[1] ? types[0] : types[1]; winners = picked.filter(p => n.picks[p] === w); }
      winners.forEach(p => { n.scores[p] = (n.scores[p]||0) + 1; });
      n.last = {picks:n.picks, winners}; n.picks = {}; n.round = (n.round||1) + 1;
      const top = Object.entries(n.scores).find(([,v]) => v >= 3);
      if (top) n.winner = top[0];
      return n;
    };
    if (g){
      const s = g.state, scores = el("div","line");
      g.players.forEach(p => scores.append(box(el("small","",friendName(p)), el("div","face",String(s.scores[p]||0)))));
      body.append(el("small","",t("fg_round")+" "+(s.round||1)), scores);
      if (s.last){
        const row = el("div","rps-reveal");
        g.players.forEach(p => { const d = el("div", s.last.winners.includes(p) ? "rps-win" : ""); d.innerHTML = (RPS_ART[s.last.picks[p]] || "<span>—</span>")+`<span>${friendName(p)}</span>`; row.append(d); });
        body.append(row, el("div","count", s.last.winners.length ? t("fg_win")+": "+fgNames(s.last.winners) : t("rps_draw")));
      }
      if (g.done) body.append(el("div","huge", s.winner === session.uid ? t("rps_won") : t("rps_lost").replace("{n}", friendName(s.winner))));
      else {
        const left = g.players.filter(p => !s.picks[p]);
        if (!s.picks[session.uid]) body.append(el("b","",t("rps_pick")), rpsPicker((b, k) => {
          const n = structuredClone(s); n.picks[session.uid] = k;
          if (g.players.every(p => n.picks[p])){ const r = resolve(n, g.players); ctl.commit(b, r, null, !!r.winner); } else ctl.commit(b, n); }));
        else body.append(el("p","",t("fg_wait").replace("{n}", fgNames(left))));
        if (Object.keys(s.picks).length >= 2 && left.length && (fgStale(g) || g.created_by === session.uid))
          body.append(button(t("fg_resolve"), "faded", b => { const r = resolve(s, g.players); ctl.commit(b, r, null, !!r.winner); }));
        fgEnd(g, ctl, body, s);
      }
    }
    if (!g || g.done){
      const startWith = fgStart(body, ctl);
      body.append(button(t("rps_again"), g ? "alt" : "", b => startWith(b, {picks:{}, scores:{}, round:1, last:null})));
    }
  }
};
