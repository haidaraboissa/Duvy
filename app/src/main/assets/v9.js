// 0.9: الألعاب والستايلات
Object.assign(T.ar, {games:"ألعابنا",g_know:"بتعرفني؟",g_pick:"هاد ولا هاد",g_guess:"خمّن رسمتي",g_dice:"النرد",
  your_turn:"دورك!",their_turn:"ناطرين {n}",g_new:"جولة جديدة",g_send:"ابعت",g_score:"إنت {a} · {n} {b}",
  k_ask:"اسأل عن حالك",k_q:"السؤال",k_a:"جوابك الصحيح (سر)",k_ideas:"أو اختار سؤال جاهز",k_guess:"خمّن جوابه",k_said:"التخمين",k_real:"الجواب الصحيح",k_right:"صح ✓",k_wrong:"غلط ✗",k_won:"عرف الجواب 💞",k_lost:"ما عرفه هالمرة",
  p_pick:"اختار بالسر",p_choose:"شو بتختار؟",p_match:"اتفقتوا 💞",p_diff:"كل واحد ذوقه 😄",p_other:"سؤال تاني",p_started:"اختيار {n}",
  d_word:"الكلمة (سر)",d_draw:"ارسمها هون",d_need:"اكتب الكلمة وارسمها",d_what:"شو رسم؟",d_tries:"المحاولات",d_won:"انحزرت 🎉",d_lost:"ما انحزرت. الكلمة:",
  dc_rule:"كل واحد يرمي نردين بدوره، ويلي بيوصل لـ40 أول بيفوز",dc_start:"ابدأ لعبة",dc_roll:"🎲 ارمي",dc_last:"آخر رمية",dc_win:"فزت 🎉",dc_lose:"فاز {n} 💐",you:"إنت",
  game_busy:"في جولة شغالة",game_turn:"مو دورك",g_news:"🎲 في جديد بالألعاب",
  style_t:"مظهر تطبيقك (خاص فيك)",tone_t:"اللون",tn_pink:"وردي",tn_blue:"أزرق",tn_classic:"كلاسيك",st_clay:"طين ناعم",st_glass:"زجاج",st_neu:"بارز وهادئ",st_vibrant:"حيوية",
  caption:"اكتب تعليق على الصورة (اختياري)",n_game:"🎲 {n} لعب، شوف الألعاب",n_remind:"💞 تذكروا… في ذكرى حلوة بينكم"});
Object.assign(T.en, {games:"Our games",g_know:"Do you know me?",g_pick:"This or that",g_guess:"Guess my drawing",g_dice:"Dice",
  your_turn:"Your turn!",their_turn:"Waiting for {n}",g_new:"New round",g_send:"Send",g_score:"You {a} · {n} {b}",
  k_ask:"Ask about yourself",k_q:"Question",k_a:"Your true answer (secret)",k_ideas:"Or pick a ready question",k_guess:"Guess the answer",k_said:"Guess",k_real:"True answer",k_right:"Right ✓",k_wrong:"Wrong ✗",k_won:"Got it 💞",k_lost:"Not this time",
  p_pick:"Choose secretly",p_choose:"What do you choose?",p_match:"You matched 💞",p_diff:"Different tastes 😄",p_other:"Another one",p_started:"{n}'s choice",
  d_word:"The word (secret)",d_draw:"Draw it here",d_need:"Write the word and draw it",d_what:"What is it?",d_tries:"Tries",d_won:"Guessed 🎉",d_lost:"Not guessed. The word:",
  dc_rule:"Take turns rolling two dice. First to 40 wins",dc_start:"Start a game",dc_roll:"🎲 Roll",dc_last:"Last roll",dc_win:"You won 🎉",dc_lose:"{n} won 💐",you:"You",
  game_busy:"A round is already running",game_turn:"Not your turn",g_news:"🎲 News in your games",
  style_t:"Your app style (just yours)",tone_t:"Colour",tn_pink:"Pink",tn_blue:"Blue",tn_classic:"Classic",st_clay:"Soft clay",st_glass:"Glass",st_neu:"Soft emboss",st_vibrant:"Vibrant",
  caption:"Add a caption (optional)",n_game:"🎲 {n} played, check the games",n_remind:"💞 Remember… a sweet memory is waiting"});

ICONS.games = svg(`<g class="a-flip"><rect x="5" y="17" width="24" height="24" rx="6" fill="#7a0e2e"/><g fill="#fff1c1"><circle cx="11" cy="23" r="2.500"/><circle cx="17" cy="29" r="2.500"/><circle cx="23" cy="35" r="2.500"/></g><rect x="23" y="7" width="20" height="20" rx="5" fill="#b8264f" stroke="#fff1c1" stroke-width="2" transform="rotate(14 33 17)"/><g fill="#fff"><circle cx="29" cy="13" r="2.200"/><circle cx="37" cy="21" r="2.200"/></g></g>`);

// ===== الألعاب =====
const IDEAS = {
  ar:["شو أكتر أكلة بحبها؟","شو لوني المفضل؟","وين بحلم نسافر؟","شو أكتر شي بزعجني؟","شو أول شي عجبني فيك؟","شو غنيتي المفضلة؟","شو بعمل لما كون زعلان؟","شو أحلى ذكرى عندي معك؟"],
  en:["What food do I love most?","What's my favourite colour?","Where do I dream of travelling?","What annoys me most?","What did I first like about you?","What's my favourite song?","What do I do when upset?","My sweetest memory with you?"]
};
const PAIRS = {
  ar:[["بحر","جبل"],["قهوة","شاي"],["صيف","شتا"],["سهرة بالبيت","مشوار برا"],["حلو","مالح"],["مكالمة","رسالة"],["صبح","ليل"],["فيلم","مشي سوا"],["هدية","مفاجأة"],["بيت بالضيعة","شقة بالمدينة"],["طبخ سوا","مطعم"],["مطر","شمس"]],
  en:[["Sea","Mountain"],["Coffee","Tea"],["Summer","Winter"],["Night in","Night out"],["Sweet","Salty"],["Call","Text"],["Morning","Night"],["Movie","Walk"],["Gift","Surprise"],["Village house","City flat"],["Cook together","Restaurant"],["Rain","Sun"]]
};
const GAMES = ["know","pick","guess","dice"];
const GAME_ICON = {know:"💭", pick:"⚖️", guess:"🖌️", dice:"🎲"};
const theirTurn = () => t("their_turn").replace("{n}", couple.partner_name);

function showGames(){
  back = showHome;
  screen(t("games"), `<div class="page" id="g_list"></div>`, backButton());
  $("back").onclick = showHome;
  const list = $("g_list");
  const buttons = GAMES.map(kind => {
    const b = el("button","alt",GAME_ICON[kind]+" "+t("g_"+kind));
    b.onclick = ()=>showGame(kind);
    list.append(b);
    return b;
  });
  const load = ()=>rpc("games_waiting").then(waiting => buttons.forEach((b,i) =>
    b.textContent = GAME_ICON[GAMES[i]]+" "+t("g_"+GAMES[i]) + (waiting.includes(GAMES[i]) ? " — "+t("your_turn") : "")));
  onPing = ()=>{ if (list.isConnected) load().catch(()=>{}); };
  load().catch(fail);
}

function showGame(kind){
  back = showGames;
  screen(t("g_"+kind), `<div class="page"><b id="g_score"></b><div id="g_body"></div></div>`, backButton());
  $("back").onclick = showGames;
  const body = $("g_body");
  let shown = null;
  const load = async(force)=>{
    const data = await rpc("game_get", {p_kind:kind});
    if (!body.isConnected) return;
    $("g_score").textContent = kind==="pick" ? "" : t("g_score").replace("{a}", data.mine).replace("{n}", couple.partner_name).replace("{b}", data.theirs);
    const key = data.round ? data.round.id+data.round.updated_at : "none";
    // لا نعيد الرسم إن لم يتغير شيء، كي لا يضيع ما يكتبه
    if (!force && key===shown) return;
    shown = key;
    body.replaceChildren();
    VIEWS[kind](body, data.round, send, start);
  };
  const act = (btn, fn) => run(btn, async()=>{ await fn(); ping(); await load(true); });
  const send = (btn, id, data) => act(btn, ()=>rpc("game_move", {p_id:id, p_data:data}));
  const start = (btn, data) => act(btn, ()=>rpc("game_start", {p_kind:kind, p_data:data}));
  onPing = ()=>{ if (body.isConnected) load().catch(()=>{}); };
  const watch = setInterval(()=>{ if (!body.isConnected) return clearInterval(watch); if (!document.hidden) load().catch(()=>{}); }, 4000);
  load().catch(fail);
}

const input = (hint, max) => { const i = el("input"); i.placeholder = hint; i.maxLength = max; return i; };
const button = (label, cls, fn) => { const b = el("button",cls,label); b.onclick = ()=>fn(b); return b; };
const box = (...items) => { const d = el("div","card"); d.append(...items); return d; };

const VIEWS = {
  know(body, r, send, start){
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
    const q = input(t("k_q"), 200), a = input(t("k_a"), 200), ideas = el("select");
    [t("k_ideas"), ...(IDEAS[lang]||IDEAS.en)].forEach((x,i) => { const o = el("option","",x); o.value = i ? x : ""; ideas.append(o); });
    ideas.onchange = ()=>{ if (ideas.value) q.value = ideas.value; };
    body.append(el("b","",t("k_ask")), ideas, q, a,
      button(t("g_send"), "", b => { if (q.value.trim() && a.value.trim()) start(b, {q:q.value.trim(), a:a.value.trim()}); }));
  },

  pick(body, r, send, start){
    if (r && r.turn){
      if (r.turn!==session.uid) return body.append(box(el("b","",r.state.a+" / "+r.state.b),
        el("div","",t("p_started").replace("{n}", me.name)+": "+r.state[r.secret.choice])), el("p","",theirTurn()));
      body.append(el("b","",t("p_choose")), button(r.state.a, "", b => send(b, r.id, {choice:"a"})),
        button(r.state.b, "", b => send(b, r.id, {choice:"b"})));
      return;
    }
    if (r) body.append(box(el("b","",r.state.a+" / "+r.state.b),
      el("div","",t("p_started").replace("{n}", nameOf(r.starter))+": "+r.state[r.secret.choice]),
      el("div","",t("p_started").replace("{n}", r.starter===session.uid ? couple.partner_name : me.name)+": "+r.state[r.state.choice]),
      el("div","count",t(r.state.match ? "p_match" : "p_diff"))));
    const card = el("div","card"), pairs = (PAIRS[lang]||PAIRS.en);
    let n = Math.floor(Math.random()*pairs.length);
    const offer = ()=>{
      const [a,b] = pairs[n];
      card.replaceChildren(el("b","",t("p_pick")), button(a, "", x => start(x, {a, b, choice:"a"})),
        button(b, "", x => start(x, {a, b, choice:"b"})), button(t("p_other"), "alt", ()=>{ n = (n+1) % pairs.length; offer(); }));
    };
    offer(); body.append(card);
  },

  guess(body, r, send, start){
    const picture = ()=>{ const i = el("img"); i.src = r.state.image; i.style.cssText = "width:100%;max-width:340px;align-self:center;border-radius:18px;background:#fff"; return i; };
    const tries = ()=>el("div","",t("d_tries")+" "+r.state.tries.length+"/5"+(r.state.tries.length ? ": "+r.state.tries.join("، ") : ""));
    if (r && r.turn){
      body.append(picture(), tries());
      if (r.turn!==session.uid) return body.append(el("p","",theirTurn()));
      const guess = input(t("d_what"), 30);
      body.append(guess, button(t("g_send"), "", b => { if (guess.value.trim()) send(b, r.id, {guess:guess.value}); }));
      return;
    }
    if (r) body.append(...(r.state.image ? [picture()] : []),
      box(el("div","count", r.state.ok ? t("d_won")+" "+r.secret.word : t("d_lost")+" "+r.secret.word), tries()));
    const word = input(t("d_word"), 30), pad = el("canvas"), colors = el("div","colors");
    pad.width = pad.height = 400;
    const g = pad.getContext("2d");
    let color = "#111111", drawing = false, used = false;
    const clear = ()=>{ g.fillStyle = "#fff"; g.fillRect(0,0,400,400); used = false; };
    clear();
    const at = e => { const r = pad.getBoundingClientRect(); return [(e.clientX-r.left)*400/r.width, (e.clientY-r.top)*400/r.height]; };
    pad.onpointerdown = e => {
      pad.setPointerCapture(e.pointerId); drawing = used = true;
      g.strokeStyle = color; g.lineWidth = 6; g.lineCap = g.lineJoin = "round";
      const [x,y] = at(e); g.beginPath(); g.moveTo(x,y); g.lineTo(x+.1,y); g.stroke();
    };
    pad.onpointermove = e => { if (drawing){ const [x,y] = at(e); g.lineTo(x,y); g.stroke(); } };
    pad.onpointerup = pad.onpointercancel = ()=>{ drawing = false; };
    ["#111111","#d50000","#ff9100","#ffd600","#00c853","#304ffe","#aa00ff","#8d5524"].forEach(c => {
      const dot = button("", "dot", ()=>{ color = c; }); dot.style.background = c; colors.append(dot);
    });
    body.append(el("b","",t("d_draw")), word, pad, colors, button(t("clear"), "alt", clear), button(t("g_send"), "", b => {
      if (!word.value.trim() || !used){ $("err").textContent = t("d_need"); return; }
      start(b, {word:word.value.trim(), image:pad.toDataURL("image/jpeg", .7)});
    }));
  },

  dice(body, r, send, start){
    body.append(el("small","",t("dc_rule")));
    if (r){
      const scores = el("div","line");
      [[session.uid, t("you")], ...Object.keys(r.state.scores).filter(id => id!==session.uid).map(id => [id, couple.partner_name])].forEach(([id, name]) => {
        const total = r.state.scores[id] || 0, bar = el("div","bar"), fill = el("i");
        fill.style.width = Math.min(100, total*2.5) + "%"; bar.append(fill);
        scores.append(box(el("small","",name), el("div","face",String(total)), bar));
      });
      body.append(scores);
      if (r.state.last){
        const dice = el("div","dice");
        r.state.last.d.forEach(n => dice.append(die(n)));
        body.append(el("small","",t("dc_last")+": "+nameOf(r.state.last.by)), dice);
      }
      if (!r.turn) body.append(el("div","huge", r.winner===session.uid ? t("dc_win") : t("dc_lose").replace("{n}", couple.partner_name)));
      else if (r.turn===session.uid) body.append(button(t("dc_roll"), "", b => send(b, r.id, {})));
      else body.append(el("p","",theirTurn()));
    }
    if (!r || !r.turn) body.append(button(t("dc_start"), r ? "alt" : "", b => start(b, {})));
  }
};
function die(n){
  const spots = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}[n];
  const d = el("div","die");
  d.setAttribute("aria-label", n);
  for (let i=0;i<9;i++) d.append(el("i", spots.includes(i) ? "on" : ""));
  return d;
}

// تنبيه داخل التطبيق حين يلعب الشريك
async function checkGames(mine){
  const news = await rpc("game_news");
  if (!couple || couple.id!==mine) return;
  const key = "game-"+mine, last = Number(localStorage.getItem(key)||0);
  if (news <= last) return;
  localStorage.setItem(key, news);
  if (last && !document.getElementById("g_body") && !document.getElementById("g_list")) toast(t("g_news"), showGames);
}

// ===== الستايلات: مشتركة بين الشريكين =====
const STYLES = {clay:{a:"#6C63FF", b:"#FF6584"}, glass:{a:"#A78BFA", b:"#8EC5FC"}, neu:{a:"#4A90E2", b:"#50E3C2"}, vibrant:{a:"#FF4757", b:"#2ED573"}};
const TONES = {pink:["#ffa0c8","#e8559a"], blue:["#7db6f7","#2f80ed"], classic:["#8f88ff","#ff6584"], night:["#8f7cf0","#3a2a8e"], sunset:["#ffb36b","#ff5a4e"], mint:["#9be8c4","#1fb87a"]};
Object.assign(T.ar, {tn_night:"ليل", tn_sunset:"غروب", tn_mint:"نعناع"}); Object.assign(T.en, {tn_night:"Night", tn_sunset:"Sunset", tn_mint:"Mint"});
// المظهر خاص بكل شخص: ستايل + درجة لون. الافتراضي للبنت وردي وللشب أزرق
function look(){
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("look")) || {}; } catch(e){}
  if (me) return {style: STYLES[me.style] ? me.style : "clay", tone: TONES[me.tone] ? me.tone : me.gender==="female" ? "pink" : "blue"};
  return {style: STYLES[saved.style] ? saved.style : "clay", tone: TONES[saved.tone] ? saved.tone : "classic"};
}
const styleName = () => look().style;
function applyLook(){
  const {style, tone} = look(), root = document.documentElement;
  const changed = root.dataset.theme!==style || root.dataset.tone!==tone;
  root.dataset.theme = style; root.dataset.tone = tone;
  if (changed && typeof paintTheme==="function") paintTheme();
  try { localStorage.setItem("look", JSON.stringify({style, tone})); } catch(e){}
}

function styleCard(){
  const card = el("div","card"), now = look();
  const pick = (style, tone) => run(null, async()=>{
    await rpc("save_look", {p_style:style, p_tone:tone}); me.style = style; me.tone = tone; applyLook(); ping();
    card.replaceWith(styleCard());
  });
  card.append(el("b","",t("style_t")));
  Object.keys(STYLES).forEach(name => {
    const b = button(t("st_"+name)+plusMark(name!=="clay"), "swatch"+(now.style===name ? " on" : ""), ()=>pick(name, now.tone));
    b.style.background = `linear-gradient(90deg,${STYLES[name].a},${STYLES[name].b})`;
    card.append(b);
  });
  card.append(el("b","",t("tone_t")));
  const tones = el("div","kinds");
  Object.keys(TONES).forEach(name => {
    const b = button(t("tn_"+name)+plusMark(["night","sunset","mint"].includes(name)), "swatch"+(now.tone===name ? " on" : ""), ()=>pick(now.style, name));
    b.style.background = `linear-gradient(90deg,${TONES[name][0]},${TONES[name][1]})`;
    tones.append(b);
  });
  card.append(tones);
  return card;
}

// ===== تعليق الصورة قبل إرسالها: يعيد النص، أو null إن ألغى =====
function askCaption(file){
  return new Promise(ok => {
    const {pop, card} = popup(), img = el("img"), text = input(t("caption"), 300), url = URL.createObjectURL(file);
    const done = value => { URL.revokeObjectURL(url); pop.remove(); ok(value); };
    img.src = url;
    card.append(img, text, button(t("send"), "", ()=>done(text.value.trim())), button(t("cancel"), "alt", ()=>done(null)));
  });
}
