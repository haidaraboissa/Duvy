// 0.11: حيواننا الأليف
Object.assign(T.ar, {pet:"حيواننا",pet_pick:"اختاروا حيوانكم سوا",pet_once:"الاختيار مرة وحدة وبيشوفه الطرفين، اتفقوا قبل 😉",pet_name:"سمّوه",pet_adopt:"تبنّوه 💕",
  pet_sure:"تتبنوا {n}؟ ما فيكم تغيروا النوع بعدين",pk_cat:"قطة",pk_dog:"كلب",pk_bear:"دب",pk_rabbit:"أرنب",pk_fish:"سمكة",pk_bird:"عصفور",
  pm_food:"الشبع",pm_water:"المي",pm_fun:"المرح",pm_clean:"النظافة",pm_energy:"النشاط",
  pa_feed:"🍽️ طعمي",pa_water:"💧 اسقي",pa_play:"🎾 العب",pa_bath:"🛁 حمّم",pa_sleep:"🌙 نوّم",pa_wake:"☀️ صحّي",
  pm_water_fish:"الأوكسجين",pa_water_fish:"🫧 أوكسجين",pa_bath_fish:"🧽 نضّف الحوض",pa_bath_bird:"🧽 نضّف القفص",
  ps_happy:"{n} مبسوط 💕",ps_ok:"{n} منيح",ps_sad:"{n} زعلان ومحتاجكم 🥺",ps_asleep:"{n} نايم… 💤",
  pet_level:"المستوى",pl_1:"صغير",pl_2:"يافع",pl_3:"كبير",pet_points:"نقاط العناية",pet_wear:"إكسسوارات",pw_none:"بلا",pw_bow:"🎀 فيونكة",pw_hat:"🥳 طربوش حفلة",pw_glasses:"👓 نظارة",pw_crown:"👑 تاج",
  pet_last:"آخر عناية: {n}",pet_turn:"اسحب ليلتفت، والمسه ليفرح",
  pet_change:"🔄 غيّروا الحيوان",pet_change_wait:"تقدروا تبدلوا الحيوان بعد {n} يوم",pet_sure_change:"تبدلوا حيوانكم إلى {n}؟ بتضل النقاط والإكسسوارات",pet_locked_change:"التبديل مسموح مرة كل شهر",
  pet_full:"مو محتاج هلق",pet_tired:"تعبان، خلوه ينام",pet_asleep:"نايم، صحّوه أول",pet_locked:"بدها نقاط أكتر",pet_exists:"تبنيتوا حيوان من قبل",n_pet:"🐾 حيوانكم محتاجكم"});
Object.assign(T.en, {pet:"Our pet",pet_pick:"Choose your pet together",pet_once:"You choose once and both see it, agree first 😉",pet_name:"Name it",pet_adopt:"Adopt 💕",
  pet_sure:"Adopt a {n}? The kind cannot be changed later",pk_cat:"Cat",pk_dog:"Dog",pk_bear:"Bear",pk_rabbit:"Rabbit",pk_fish:"Fish",pk_bird:"Bird",
  pm_food:"Food",pm_water:"Water",pm_fun:"Fun",pm_clean:"Clean",pm_energy:"Energy",
  pa_feed:"🍽️ Feed",pa_water:"💧 Water",pa_play:"🎾 Play",pa_bath:"🛁 Bath",pa_sleep:"🌙 Sleep",pa_wake:"☀️ Wake",
  pm_water_fish:"Oxygen",pa_water_fish:"🫧 Oxygen",pa_bath_fish:"🧽 Clean tank",pa_bath_bird:"🧽 Clean cage",
  ps_happy:"{n} is happy 💕",ps_ok:"{n} is fine",ps_sad:"{n} is sad and needs you 🥺",ps_asleep:"{n} is sleeping… 💤",
  pet_level:"Level",pl_1:"Baby",pl_2:"Young",pl_3:"Grown",pet_points:"Care points",pet_wear:"Accessories",pw_none:"None",pw_bow:"🎀 Bow",pw_hat:"🥳 Party hat",pw_glasses:"👓 Glasses",pw_crown:"👑 Crown",
  pet_last:"Last cared by {n}",pet_turn:"Drag to turn, tap to cheer",
  pet_change:"🔄 Change pet",pet_change_wait:"You can change the pet in {n} days",pet_sure_change:"Switch your pet to {n}? Points and accessories stay",pet_locked_change:"Changing is allowed once a month",
  pet_full:"Not needed now",pet_tired:"Tired, let it sleep",pet_asleep:"Sleeping, wake it first",pet_locked:"Needs more points",pet_exists:"You already have a pet",n_pet:"🐾 Your pet needs you"});

ICONS.pet = svg(`<g class="a-pop"><path d="M9 20L8 5l12 8zM39 20l1-15-12 8z" fill="#e8892f"/><ellipse cx="24" cy="27" rx="18" ry="16" fill="#ffb45c"/><g fill="#241a20"><ellipse cx="17" cy="25" rx="3.500" ry="4.500"/><ellipse cx="31" cy="25" rx="3.500" ry="4.500"/></g><g fill="#fff"><circle cx="16" cy="23.500" r="1.400"/><circle cx="30" cy="23.500" r="1.400"/></g><ellipse cx="24" cy="33" rx="2.500" ry="1.800" fill="#ff8fab"/><path d="M19 36q2.500 2.500 5 0q2.500 2.500 5 0" stroke="#241a20" stroke-width="1.500" fill="none"/></g>`);

const PET_KINDS = {cat:"🐱", dog:"🐶", bear:"🐻‍❄️", rabbit:"🐰", fish:"🐠", bird:"🐤"};
const PET_WEAR = {"":0, bow:50, hat:150, glasses:300, crown:600};
const petLevel = xp => xp < 100 ? 1 : xp < 400 ? 2 : 3;

// مسرح العرض: خلفية حسب النوع، ولوحة ثلاثية الأبعاد تدور بالسحب وتفرح باللمس
function petStage(kind){
  const stage = el("div","stage "+(kind==="fish" ? "sea" : "room"));
  if (kind==="fish") for (let i=0;i<9;i++){
    const bubble = el("i","bubble"); bubble.style.left = 5+Math.random()*90+"%"; bubble.style.animationDelay = Math.random()*5+"s";
    bubble.style.width = bubble.style.height = 6+Math.random()*10+"px"; stage.append(bubble);
  }
  const view = PETSPR.create(stage, kind);
  if (!view) stage.append(el("div","big",PET_KINDS[kind]));
  let start = null, moved = 0;
  stage.onpointerdown = e => { start = e.clientX; moved = 0; stage.setPointerCapture(e.pointerId); };
  stage.onpointermove = e => { if (start===null) return; if (view) view.turn((e.clientX-start)*.012); moved += Math.abs(e.clientX-start); start = e.clientX; };
  stage.onpointerup = ()=>{ if (start!==null && moved<8){ if (view) view.cheer(); float(stage, "💗"); } start = null; };
  stage.onpointercancel = ()=>{ start = null; };
  return {stage, view};
}
function float(stage, mark){
  for (let i=0;i<8;i++){
    const x = el("i","rise",mark);
    x.style.left = 15+Math.random()*65+"%"; x.style.animationDelay = i*.08+"s";
    stage.append(x); setTimeout(()=>x.remove(), 2200);
  }
}

function showPet(){
  back = showHome;
  screen(t("pet"), `<div class="page" id="pet"></div>`, backButton());
  $("back").onclick = showHome;
  const page = $("pet");
  let pet, shown = null, parts = null;

  const load = async()=>{
    const fresh = await rpc("pet_get");
    if (!page.isConnected) return;
    pet = fresh && fresh.kind ? fresh : null;
    if (!pet){ if (shown!=="none"){ shown = "none"; adopt(); } return; }
    if (shown!==pet.kind){ shown = pet.kind; build(); }
    try { localStorage.setItem("petKind", pet.kind); } catch(e){} window.__petKind = pet.kind; if (typeof syncFloat==="function") syncFloat(pet.kind);
    update();
  };

  function adopt(changing){
    let kind = changing && pet ? pet.kind : "cat";
    const name = el("input"); name.maxLength = 20; name.placeholder = t("pet_name"); if (changing && pet) name.value = pet.name;
    const choices = el("div","kinds"), holder = el("div");
    const pick = k => {
      kind = k;
      holder.replaceChildren(petStage(k).stage);
      [...choices.children].forEach(b => b.classList.toggle("on", b.dataset.kind===k));
    };
    Object.keys(PET_KINDS).forEach(k => {
      const b = el("button","alt",PET_KINDS[k]+" "+t("pk_"+k)+plusMark(k!=="cat" && k!=="dog")); b.dataset.kind = k; b.onclick = ()=>pick(k); choices.append(b);
    });
    const go = el("button","",t("pet_adopt"));
    go.onclick = async ()=>{
      if (!name.value.trim()){ name.focus(); return; }
      if (await askBox(t(changing ? "pet_sure_change" : "pet_sure").replace("{n}", t("pk_"+kind)))) run(go, async()=>{
        await rpc("pet_choose", {p_kind:kind, p_name:name.value.trim()}); ping(); await load();
        if (!pet && typeof pickWaitNote === "function" && typeof inFriends === "function" && inFriends()) pickWaitNote();
      });
    };
    const cancel = el("button","alt",t("close")); cancel.onclick = ()=>{ shown = null; load().catch(fail); };
    page.replaceChildren(el("b","",t("pet_pick")), el("small","",t("pet_once")), holder, choices, name, go, ...(changing ? [cancel] : []));
    pick(kind);
  }

  const label = (type, key) => {
    const special = type+"_"+key+"_"+pet.kind;
    return T[lang][special] || t(type+"_"+key);
  };
  const act = (btn, action) => run(btn, async()=>{
    await rpc("pet_care", {p_action:action}); ping();
    if (parts.view){ ({feed:"eat", water:"drink", bath:"clean", play:"cheer"}[action] && parts.view[{feed:"eat", water:"drink", bath:"clean", play:"cheer"}[action]]()); }
    if (action==="play" || action==="sleep" || action==="wake" || !parts.view) float(parts.stage, {feed:"🍽️", water:"💧", play:"🎾", bath:"🫧", sleep:"💤", wake:"☀️"}[action]);
    await load();
  });

  function build(){
    parts = petStage(pet.kind);
    parts.zz = el("span","zz","💤");
    parts.stage.append(parts.zz);
    parts.title = el("b","petname");
    parts.meters = {};
    const meters = el("div","card");
    ["food","water","fun","clean","energy"].forEach(key => {
      const row = el("div","meter"), bar = el("div","bar"), fill = el("i");
      bar.append(fill); row.append(el("small","",label("pm",key)), bar);
      meters.append(row); parts.meters[key] = fill;
    });
    const actions = el("div","kinds");
    parts.actions = {};
    ["feed","water","play","bath","sleep"].forEach(a => {
      const b = el("button","",label("pa",a));
      b.onclick = ()=>act(b, a==="sleep" && pet.sleep_until ? "wake" : a);
      actions.append(b); parts.actions[a] = b;
    });
    parts.growth = el("div","card");
    const fb = el("button","alt",t("fl_open")); fb.onclick = ()=>{ window.__petKind = pet.kind; showFloat(); };
    page.replaceChildren(parts.title, parts.stage, el("small","",t("pet_turn")), actions, meters, parts.growth, fb);
  }

  function update(){
    const low = Math.min(pet.food, pet.water, pet.fun, pet.clean), asleep = !!pet.sleep_until;
    parts.title.textContent = t(asleep ? "ps_asleep" : low<25 ? "ps_sad" : low>60 ? "ps_happy" : "ps_ok").replace("{n}", pet.name);
    if (parts.view) parts.view.set({sad:low<25 && pet.food>=25, hungry:pet.food<25, happy:low>60, dirty:pet.clean<30, asleep, wear:pet.wear, dirt:pet.clean>=70?0:pet.clean>=45?2:pet.clean>=25?4:6, age:[.8,.9,1][petLevel(pet.xp)-1]});
    parts.zz.hidden = !!parts.view || !asleep;
    parts.stage.classList.toggle("night", asleep);
    Object.entries(parts.meters).forEach(([key, fill]) => {
      fill.style.width = Math.round(pet[key]) + "%";
      fill.style.background = pet[key]<25 ? "#e53935" : pet[key]<60 ? "#ffa000" : "#43a047";
    });
    parts.actions.sleep.textContent = t(asleep ? "pa_wake" : "pa_sleep");
    const level = petLevel(pet.xp), wear = el("div","kinds");
    Object.entries(PET_WEAR).forEach(([id, need]) => {
      const open = pet.xp >= need, b = el("button","alt"+(pet.wear===id ? " on" : ""), t("pw_"+(id||"none")) + (open ? "" : " 🔒 "+need));
      b.disabled = !open;
      b.onclick = ()=>run(b, async()=>{ await rpc("pet_wear", {p_wear:id}); ping(); await load(); });
      wear.append(b);
    });
    const waitMs = pet.change_at ? new Date(pet.change_at) - Date.now() : 0, change = waitMs > 0
      ? el("small","",t("pet_change_wait").replace("{n}", Math.ceil(waitMs/86400000)))
      : (()=>{ const b = el("button","alt",t("pet_change")); b.onclick = ()=>{ shown = "none"; adopt(true); }; return b; })();
    parts.growth.replaceChildren(el("b","",t("pet_level")+" "+level+" · "+t("pl_"+level)), el("div","",t("pet_points")+": "+pet.xp),
      ...(pet.last_by ? [el("small","",t("pet_last").replace("{n}", nameOf(pet.last_by)))] : []), el("b","",t("pet_wear")), wear, change);
  }

  onPing = ()=>{ if (page.isConnected) load().catch(()=>{}); };
  const watch = setInterval(()=>{ if (!page.isConnected) return clearInterval(watch); if (!document.hidden) load().catch(()=>{}); }, 15000);
  load().catch(fail);
}
