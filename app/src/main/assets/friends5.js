// 0.36: توزيع الحدائق والحيوانات على أزواج في وضع الأصدقاء
Object.assign(T.ar, {pair_t:"مين رفيقك؟", pair_note:"بالحديقة والحيوان الأليف، كل اثنين بيتشاركوا. اختار مين بتحب تشارك، ولو اتفقتوا الاثنين بتصيروا زوج. الباقي بالقرعة.", pair_any:"ما عندي تفضيل", pair_wait:"بانتظار الباقي ({n}/{m})", pair_draw:"🎲 اسحبوا القرعة هلق", pair_done:"تم التوزيع ✓", pair_mine:"شريكك: {n}", pair_solo:"إلك حوض وحيوان لحالك", pair_redo:"إعادة التوزيع (بدها موافقة الكل)", pair_redo_wait:"بانتظار موافقة الباقين على إعادة التوزيع", pair_chosen:"اخترت: {n}", pick_plant:"{n} بيقترح زراعة {c} بحوضكم المشترك", pick_pet:"{n} بدو حيوان {c} اسمه {x}", pick_wait:"انتظري/انتظر موافقة شريكك على الاختيار ⏳", field_owners:"الحوض لـ {n}", pick_ok:"موافق", pick_no:"لا"});
Object.assign(T.en, {pair_t:"Who is your partner?", pair_note:"In the garden and pet, people share in pairs. Pick who you'd like to share with; if you both pick each other you become a pair. The rest is decided by lottery.", pair_any:"No preference", pair_wait:"Waiting for the others ({n}/{m})", pair_draw:"🎲 Draw the lottery now", pair_done:"Pairing done ✓", pair_mine:"Your partner: {n}", pair_solo:"You have your own bed and pet", pair_redo:"Redo pairing (everyone must agree)", pair_redo_wait:"Waiting for the others to agree to redo", pair_chosen:"You chose: {n}", pick_plant:"{n} suggests planting {c} in your shared bed", pick_pet:"{n} wants a {c} named {x}", pick_wait:"Waiting for your partner to agree ⏳", field_owners:"Bed of {n}", pick_ok:"Agree", pick_no:"No"});

const pairNames = ids => ids.map(friendName).join(" + ");

async function showFriendPairing(next){
  back = showHome;
  const info = await rpc("friend_pairing_info");
  const members = friendGroup.members;
  screen(t("pair_t"), `<div class="page"><div class="card" id="pr"></div></div>`, backButton());
  $("back").onclick = showHome;
  const box = $("pr");
  if (info.state === "done"){
    const me = info.units.find(u => u.user === session.uid);
    const mates = me ? info.units.filter(u => u.unit === me.unit && u.user !== session.uid).map(u => friendName(u.user)) : [];
    box.append(el("b","", t("pair_done")), el("div","", mates.length ? t("pair_mine").replace("{n}", mates.join(" + ")) : t("pair_solo")));
    const redo = el("button","alt", t("pair_redo"));
    redo.onclick = ()=>run(redo, async()=>{ await rpc("friend_pair_redo"); showFriendPairing(next); });
    if (me && me.reset) box.append(el("small","", t("pair_redo_wait"))); else box.append(redo);
    if (next){ const go = el("button","", "▶"); go.onclick = next; box.prepend(go); }
    return;
  }
  box.append(el("small","", t("pair_note")));
  const choose = who => run(null, async()=>{
    await rpc("friend_pair_wish", {p_partner: who});
    const again = await rpc("friend_pairing_info");
    if (again.state === "done" && next) next(); else showFriendPairing(next);
  });
  const rows = members.filter(m => m.id !== session.uid).map(m => [m.name + (info.voted.includes(m.id) ? " ✓" : ""), m.id]);
  rows.push([t("pair_any"), null]);
  for (const [label, id] of rows){
    const b = el("button", info.voted.includes(session.uid) && info.my_wish === id ? "" : "alt", label);
    b.onclick = ()=>choose(id); box.append(b);
  }
  if (info.voted.includes(session.uid)){
    box.append(el("small","", t("pair_wait").replace("{n}", info.voted.length).replace("{m}", info.n)));
    const d = el("button","", t("pair_draw"));
    d.onclick = ()=>run(d, async()=>{ await rpc("friend_pair_now"); const a = await rpc("friend_pairing_info"); if (a.state === "done" && next) next(); else showFriendPairing(next); });
    box.append(d);
  }
}

// حارس: الحديقة والحيوان في وضع الأصدقاء يحتاجان توزيعاً أولاً (٣ أعضاء فأكثر)
{
  const guard = fn => function(){
    if (typeof inFriends !== "function" || !inFriends()) return fn.apply(this, arguments);
    const go = ()=>fn.apply(this, arguments);
    rpc("friend_pairing_info").then(i => { if (i.n >= 3 && i.state !== "done") showFriendPairing(go); else go(); }).catch(fail);
  };
  showGarden = guard(showGarden); showPet = guard(showPet);
}

// اقتراحات الزرع/الحيوان المشتركة: الشريك يوافق أو يرفض
const pickAsked = new Set();
async function checkFriendPicks(){
  if (typeof inFriends !== "function" || !inFriends() || !session) return;
  const list = await rpc("friend_picks_now");
  const ask = list.find(p => !p.mine && !pickAsked.has(p.id));
  if (!ask || $("pop")) return;
  pickAsked.add(ask.id);
  const {pop, card} = popup();
  const name = ask.kind === "plant" ? t("f_" + ask.choice) : t("pk_" + ask.choice);
  card.append(el("b","", t(ask.kind === "plant" ? "pick_plant" : "pick_pet").replace("{n}", friendName(ask.proposer)).replace("{c}", name).replace("{x}", ask.name || "")));
  for (const [label, cls, ok] of [[t("pick_ok"), "", true], [t("pick_no"), "alt", false]]){
    const b = el("button", cls, label);
    b.onclick = ()=>{ pop.remove(); rpc("friend_pick_answer", {p_id:ask.id, p_ok:ok}).then(()=>{ ping(); }).catch(fail); };
    card.append(b);
  }
}
{
  const base = checkFriendPlays;
  checkFriendPlays = async function(){ await base.apply(this, arguments); await checkFriendPicks().catch(()=>{}); };
}
function pickWaitNote(){ const {pop, card} = popup(); card.append(el("div","", t("pick_wait"))); const b = el("button","", "OK"); b.onclick = ()=>pop.remove(); card.append(b); }
