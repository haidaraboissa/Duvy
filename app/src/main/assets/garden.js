// 0.10: حديقتنا
Object.assign(T.ar, {garden:"حديقتنا",gd_wild:"أرض بدها تنظيف",gd_clean:"نظيفة، بدها فلاحة",gd_tilled:"جاهزة للزراعة",
  gd_do_clean:"🧹 نضّف",gd_do_till:"⛏️ افلح",gd_do_plant:"اختاروا شتلة",gd_water:"💧 اسقي",gd_feed:"🌿 سمّد",gd_pick:"✂️ اقطف",
  gd_days:"{n} يوم",gd_left:"باقي تقريباً {n} يوم إذا ضلت مسقية ومسمدة",gd_bloom:"تفتحت 🌸 اقطفوها",gd_growth:"النمو",
  gd_water_ok:"💧 مسقية لـ {t}",gd_water_no:"💧 عطشانة، النمو واقف",gd_feed_ok:"🌿 مسمدة لـ {t}",gd_feed_no:"🌿 بدها سماد، النمو واقف",
  gd_h:"{n} ساعة",gd_picked:"قطفتوها 💐 صارت هدية متاحة بقسم الهدايا",gd_basket:"سلة القطاف",gd_empty:"لسا ما قطفتوا شي",gd_tap:"اكبس على حوض",
  garden_wet:"لسا الأرض رطبة",garden_fed:"السماد لسا كافي",garden_state:"تغيّرت حالة الحوض، جرّب مرة تانية",gift_locked:"هالوردة بتنفتح بعد ما تقطفوها",
  mem_harvest:"قطفها",n_garden:"🌱 حديقتكم محتاجتكم",
  f_daisy:"أقحوان",f_sunflower:"دوار الشمس",f_tulip:"توليب",f_carnation:"قرنفل",f_lavender:"خزامى",f_jasmine:"ياسمين",f_iris:"سوسن",f_lily:"زنبق",f_rose:"ورد جوري",f_orchid:"أوركيد"});
Object.assign(T.ar, {gd_points:"نقاط الأزهار",gd_points_got:"قطفتوها ⭐ صارت {n} نقطة",gift_paid:"بالدفع",gift_paid_note:"هالهدية الفاخرة رح تكون متاحة بالدفع قريباً 💳",gift_spend:"بدك تصرف {n} نقطة على هالهدية؟",gift_points:"نقاطكم ما بتكفي، اقطفوا أزهار أكتر ⭐",fl_nogift:"ما عندك هدايا من شريكك بصندوقك بعد. أول ما يهديك بتقدر تختارها هون",fl_bat_d2:"اختار من هدايا شريكك يلي بصندوقك: شكلها الأبيض بيصير أيقونة التطبيق بشريط الحالة، والصورة الملونة بتنحط فوقها. اضغط «ضبط المكان» مرة وحدة."});
Object.assign(T.en, {gd_points:"Flower points",gd_points_got:"Picked ⭐ it turned into {n} points",gift_paid:"Paid",gift_paid_note:"This premium gift will be available for purchase soon 💳",gift_spend:"Spend {n} points on this gift?",gift_points:"Not enough points, harvest more flowers ⭐",fl_nogift:"No gifts from your partner in your box yet. Pick one here once they send you one",fl_bat_d2:"Choose from the gifts your partner sent you: its white shape becomes the app’s status-bar icon and the colored picture goes over it. Tap “Set position” once."});
Object.assign(T.en, {garden:"Our garden",gd_wild:"Needs cleaning",gd_clean:"Clean, needs tilling",gd_tilled:"Ready to plant",
  gd_do_clean:"🧹 Clean",gd_do_till:"⛏️ Till",gd_do_plant:"Pick a plant",gd_water:"💧 Water",gd_feed:"🌿 Fertilize",gd_pick:"✂️ Harvest",
  gd_days:"{n} days",gd_left:"About {n} days left if watered and fed",gd_bloom:"In bloom 🌸 harvest it",gd_growth:"Growth",
  gd_water_ok:"💧 Watered for {t}",gd_water_no:"💧 Thirsty, growth paused",gd_feed_ok:"🌿 Fed for {t}",gd_feed_no:"🌿 Needs fertilizer, growth paused",
  gd_h:"{n} hours",gd_picked:"Harvested 💐 now available in Gifts",gd_basket:"Harvest basket",gd_empty:"Nothing harvested yet",gd_tap:"Tap a bed",
  garden_wet:"The soil is still wet",garden_fed:"Still fed",garden_state:"The bed changed, try again",gift_locked:"Harvest this flower first",
  mem_harvest:"Picked by",n_garden:"🌱 Your garden needs you",
  f_daisy:"Daisy",f_sunflower:"Sunflower",f_tulip:"Tulip",f_carnation:"Carnation",f_lavender:"Lavender",f_jasmine:"Jasmine",f_iris:"Iris",f_lily:"Lily",f_rose:"Rose",f_orchid:"Orchid"});

// الأيام مطابقة لدالة flower_days في قاعدة البيانات
const FLOWERS = {daisy:21,sunflower:24,tulip:28,carnation:32,lavender:36,jasmine:40,iris:44,lily:48,rose:54,orchid:60};

ICONS.garden = svg(`<path d="M7 38h34l-4 8H11z" fill="#8d5a2b"/><path d="M5 34h38v6H5z" fill="#b5793f"/><g class="a-pop"><path d="M24 35V19" stroke="#4e8a2e" stroke-width="3"/><path d="M24 30c-9 1-12-4-12-7 6-1 11 2 12 7zM24 27c8 1 12-3 12-7-6-1-11 2-12 7z" fill="#7cb342"/><g fill="#d81b60"><circle cx="24" cy="8" r="5"/><circle cx="30" cy="13" r="5"/><circle cx="28" cy="20" r="5"/><circle cx="20" cy="20" r="5"/><circle cx="18" cy="13" r="5"/></g><circle cx="24" cy="14.500" r="4.500" fill="#ffca28"/></g>`);

// ===== رسم الأزهار: رأس الزهرة حول النقطة 0,0 بنصف قطر يقارب 16 =====
const petals = (n, shape, turn=0) => Array.from({length:n}, (_,i) => `<g transform="rotate(${turn+i*360/n})">${shape}</g>`).join("");
const oval = (cy, rx, ry, fill, edge="none") => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${edge}" stroke-width=".6"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const HEADS = {
  daisy: () => petals(14, oval(-10,2.6,7,"#fff","#cfd8dc")) + dot(0,0,5.500,"#ffca28") + dot(-1.500,-1.500,2,"#ffe082"),
  sunflower: () => petals(14, `<path d="M0 -17Q5 -10 0 -5Q-5 -10 0 -17Z" fill="#ffb300"/>`) + petals(14, `<path d="M0 -14Q4 -9 0 -5Q-4 -9 0 -14Z" fill="#ffd54f"/>`,13) + dot(0,0,7.500,"#5d4037") + petals(8, dot(0,-4,1.100,"#a1887f")),
  tulip: () => `<path d="M-11 -8Q-12 12 0 13Q12 12 11 -8L5 -1L0 -13L-5 -1Z" fill="#ff5252"/><path d="M-5 -1L0 -13L5 -1Q7 9 0 13Q-7 9 -5 -1Z" fill="#e53935"/><path d="M-8 -2Q-9 6 -3 10" stroke="#ff8a80" stroke-width="1.500" fill="none"/>`,
  carnation: () => petals(11, `<path d="M0 0L-6 -13l3 2 1-4 2 3 2-3 1 4 3-2Z" fill="#f48fb1"/>`) + petals(8, `<path d="M0 0L-4 -9l2 1 2-3 2 3 2-1Z" fill="#ec407a"/>`,20) + petals(5, dot(0,-2.500,2.600,"#f8bbd0")),
  lavender: () => [[-8,3,-14],[0,-3,0],[8,3,14]].map(([x,y,a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 14V-8" stroke="#558b2f" stroke-width="1.500"/>${[-13,-9,-5,-1,3].map((v,i) => dot(i%2?-2:2,v,2.700,i%2?"#7e57c2":"#9575cd") + dot(i%2?1.500:-1.500,v+1.500,2,"#b39ddb")).join("")}</g>`).join(""),
  jasmine: () => [[-7,-5,1],[8,-2,.85],[-1,8,.95]].map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">${petals(5, oval(-5.500,3.200,6,"#fffdf5","#d7ccc8"))}${dot(0,0,2,"#ffe082")}</g>`).join(""),
  iris: () => petals(3, `<path d="M0 0C-11 -4 -9 -17 0 -17C9 -17 11 -4 0 0Z" fill="#5c6bc0"/>`) + petals(3, `<path d="M0 0C-7 -3 -6 -13 0 -14C6 -13 7 -3 0 0Z" fill="#9fa8da"/><path d="M0 -2V-9" stroke="#ffd54f" stroke-width="1.800" stroke-linecap="round"/>`,60),
  lily: () => petals(6, `<path d="M0 0C-8 -6 -5 -14 0 -18C5 -14 8 -6 0 0Z" fill="#ffab91" stroke="#ff7043" stroke-width=".7"/>`) + petals(6, `<path d="M0 -2V-10" stroke="#8d6e63" stroke-width=".8"/>${dot(0,-10.500,1.400,"#6d4c41")}`,30) + dot(-4,-9,.8,"#bf360c") + dot(5,6,.8,"#bf360c"),
  rose: () => petals(6, oval(-8,8,8,"#c2185b")) + petals(5, oval(-5,6.500,6.500,"#d81b60","#ad1457"),36) + petals(4, oval(-2.500,4.500,4.500,"#e91e63","#ad1457")) + `<path d="M-3 1C-4 -4 4 -5 4 0C4 4 -2 4 -2 0C-2 -2 2 -2 1.500 0" stroke="#880e4f" stroke-width="1.300" fill="none"/>`,
  orchid: () => petals(3, oval(-10,4.500,9,"#ce93d8","#ab47bc")) + `<ellipse cx="-9" cy="2" rx="9" ry="7" fill="#e1bee7" stroke="#ab47bc" stroke-width=".7"/><ellipse cx="9" cy="2" rx="9" ry="7" fill="#e1bee7" stroke="#ab47bc" stroke-width=".7"/><path d="M0 0C-8 2 -7 13 0 13C7 13 8 2 0 0Z" fill="#ab218e"/>` + dot(0,1,3,"#fff59d") + dot(0,6,1,"#fff")
};
const flowerIcon = id => `<svg viewBox="-20 -20 40 40" width="1.2em" height="1.2em" style="vertical-align:middle">${HEADS[id]()}</svg>`;

const leaf = (x, y, side, s=1) => `<path d="M0 0C6 -9 18 -9 22 -3C15 4 6 5 0 0Z" fill="url(#leafg)" transform="translate(${x} ${y}) scale(${side*s} ${s}) rotate(-12)"/>`;
const stem = (x, top) => `<path d="M${x} 82Q${x+4} ${(82+top)/2} ${x} ${top}" stroke="#4e8a2e" stroke-width="3" fill="none" stroke-linecap="round"/>`;

function plantArt(flower, part){
  if (part >= 1) return [[34,40,.9],[86,40,.9],[60,26,1.15]].map(([x,y,s],i) =>
    `<g class="sway" style="animation-delay:${-i*.7}s">${stem(x,y)}${leaf(x,68,1,.8)}${leaf(x,60,-1,.7)}<g transform="translate(${x} ${y}) scale(${s})">${HEADS[flower]()}</g></g>`).join("")
    + [[16,20],[104,16],[84,62]].map(([x,y],i) => `<text class="twinkle" style="animation-delay:${i*.4}s" x="${x}" y="${y}" font-size="11" fill="#f9a825">✦</text>`).join("");
  if (part < .08) return [38,60,82].map(x => `<ellipse cx="${x}" cy="83" rx="7" ry="3.500" fill="#5d4037"/><ellipse cx="${x}" cy="81" rx="2.500" ry="1.800" fill="#d7b98e"/>`).join("");
  const top = part < .3 ? 70 : part < .55 ? 56 : 42;
  return [34,60,86].map((x,i) => `<g class="sway" style="animation-delay:${-i*.7}s">${stem(x,top)}${leaf(x,top+3,1,part<.3?.55:.75)}${leaf(x,top+4,-1,part<.3?.55:.75)}${part>=.3 ? leaf(x,top+16,1,.7)+leaf(x,top+19,-1,.7) : ""}${part>=.55 ? `<path d="M${x-6} ${top-3}Q${x} ${top-22} ${x+6} ${top-3}Q${x} ${top+5} ${x-6} ${top-3}Z" fill="url(#leafg)"/><path d="M${x-3} ${top-9}Q${x} ${top-20} ${x+3} ${top-9}Z" fill="${BUDS[flower]}"/>` : ""}</g>`).join("");
}
const BUDS = {daisy:"#fff",sunflower:"#ffb300",tulip:"#ff5252",carnation:"#f48fb1",lavender:"#9575cd",jasmine:"#fffdf5",iris:"#5c6bc0",lily:"#ff8a65",rose:"#c2185b",orchid:"#ce93d8"};

const MONARCH = `<svg viewBox="-30 -24 60 48" width="38" height="30" aria-hidden="true"><g class="wing l"><path d="M0 -2C-8 -22 -26 -20 -28 -8C-29 0 -14 2 0 1Z" fill="#f28c1b" stroke="#2b1a0e" stroke-width="2"/><path d="M-6 -6L-22 -11M-6 -2L-24 -5M-4 -10L-16 -17" stroke="#2b1a0e" stroke-width=".9"/><path d="M0 2C-10 2 -24 8 -20 18C-16 24 -4 14 0 5Z" fill="#ef7d12" stroke="#2b1a0e" stroke-width="2"/><circle cx="-24" cy="-9" r="1.300" fill="#fff"/><circle cx="-20" cy="-14" r="1.200" fill="#fff"/><circle cx="-17" cy="17" r="1.200" fill="#fff"/></g><g class="wing r"><path d="M0 -2C8 -22 26 -20 28 -8C29 0 14 2 0 1Z" fill="#f28c1b" stroke="#2b1a0e" stroke-width="2"/><path d="M6 -6L22 -11M6 -2L24 -5M4 -10L16 -17" stroke="#2b1a0e" stroke-width=".9"/><path d="M0 2C10 2 24 8 20 18C16 24 4 14 0 5Z" fill="#ef7d12" stroke="#2b1a0e" stroke-width="2"/><circle cx="24" cy="-9" r="1.300" fill="#fff"/><circle cx="20" cy="-14" r="1.200" fill="#fff"/><circle cx="17" cy="17" r="1.200" fill="#fff"/></g><ellipse cx="0" cy="0" rx="2.200" ry="11" fill="#2b1a0e"/><path d="M-1 -10Q-6 -20 -10 -21M1 -10Q6 -20 10 -21" stroke="#2b1a0e" stroke-width=".9" fill="none"/></svg>`;

// حقل واحد: رقعة تراب فوق الحوض الكبير في الصورة، وفوقها النبات حسب المرحلة
// نبتة الحقل بصور الأنمي: مراحل النمو ثم الزهرة المتفتحة، وكلها تتمايل
// مواضع النبات داخل الحقل. الحقل الأيسر بإحداثيات الصورة (صفوف تتجه من الأسفل يساراً إلى الأعلى يميناً)، والأيمن بمقياس 240×90
function spots(slot, size){
  if (slot === 1){
    const out = [];
    [-2.1,-1.6,-1.1,-.65].forEach(u => [395,435,475,510].forEach(y => out.push({x: 710+(y-203)*u, y, s: (55+(y-395)*.48)*size})));
    return out;
  }
  const out = [];
  [[34,30,34],[60,40,46],[86,52,60]].forEach(([y, s, gap]) => { for (let c = -1.5; c <= 1.5; c++) out.push({x: 120+c*gap, y, s: s*size}); });
  return out;
}
function plantedArt(p){
  const part = p.grown / p.need, id = p.flower, bloom = part >= 1;
  if (bloom && !GIFT_IMG["f_"+id]) return `<g transform="translate(60 -8) scale(.8)">${plantArt(id, 1)}</g>`;
  const n = part < .08 ? 1 : part < .3 ? 2 : part < .55 ? 3 : part < .8 ? 4 : 5;
  const src = bloom ? GIFT_IMG["f_"+id] : `gifts/stage_${n}.webp`;
  let out = "", k = 0;
  spots(p.slot, bloom ? 1.15 : 1).forEach(a => {
    out += `<image class="fimg" href="${src}" x="${a.x - a.s/2}" y="${a.y - a.s}" width="${a.s}" height="${a.s}" preserveAspectRatio="xMidYMax meet" style="animation-delay:${(-(k++ * .37) % 3).toFixed(2)}s"/>`;
  });
  return out;
}
function fieldArt(p, wet){
  const one = p.slot === 1, box = one ? "30 340 620 220" : "0 0 240 90", sp = spots(p.slot, 1), tuft = one ? .4 : .22;
  let inner = "";
  if (p.state==="wild") inner = sp.filter((_,i)=>i%2===0).map(a => `<path transform="translate(${a.x} ${a.y}) scale(${a.s*tuft/10})" d="M0 0l-5-13 4 8 1-14 2 14 5-10-3 15Z" fill="#7cb342"/>`).join("");
  else if (p.state==="clean") inner = sp.filter((_,i)=>i%2===1).map(a => `<circle cx="${a.x}" cy="${a.y-a.s*.1}" r="${one?5:2}" fill="#5d4037" opacity=".6"/>`).join("");
  else if (p.state!=="tilled") inner = plantedArt(p);
  const wetRect = one ? `<polygon points="335,347 640,347 548,520 520,556 40,520 40,495 100,462 165,435" fill="#1b0f08" opacity=".26"/>` : `<rect x="6" y="6" width="228" height="80" rx="30" fill="#1b0f08" opacity=".28"/>`;
  return `<svg viewBox="${box}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${wet ? wetRect : ""}${inner}</svg>`;
}

const GARDEN_CSS = `
.garden-page{padding-top:0}
.stage{position:relative;aspect-ratio:3/2;width:100%;border-radius:24px;overflow:hidden;background:#7cc242 url(garden.webp) center/cover no-repeat;box-shadow:0 6px 18px #0004;direction:ltr}
#app button.field{position:absolute;display:block;padding:0;background:none;border:0!important;outline:0;box-shadow:none!important;border-radius:0;color:#1b3a0b;cursor:pointer;top:41%;height:27%}
#app button.field:hover,#app button.field:active,#app button.field.on{background:none!important;border:0!important;box-shadow:none!important;transform:none!important}#app button.field.f1{left:2.4%;width:49.7%;top:40.9%;height:26.4%}#app button.field.f2{left:51%;width:48%;top:42%;height:28%}
.field svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.field .tag{position:absolute;left:50%;bottom:-4%;transform:translateX(-50%);white-space:nowrap;font:bold 12px/1.2 system-ui,sans-serif;background:#ffffffd9;color:#1b3a0b;padding:3px 9px;border-radius:12px;direction:rtl;box-shadow:0 1px 4px #0003}
.field .owners{position:absolute;bottom:2%;left:6%;font-size:11px;background:#fffc;border-radius:8px;padding:1px 6px;color:#333}
.field.on .tag{background:#fff59d;box-shadow:0 0 0 2px #f9a825}
.field .needs{position:absolute;top:2%;right:12%;font-size:20px;animation:blink .8s infinite alternate;filter:drop-shadow(0 1px 2px #0006)}
.field .drop{position:absolute;top:10%;font-style:normal;font-size:20px;animation:fall 1s ease-in forwards;pointer-events:none}
.mfly{position:absolute;left:0;top:0;width:44px;height:35px;pointer-events:none;animation:mflight 22s ease-in-out infinite}
.mfly .bob{animation:mbob 1.1s ease-in-out infinite alternate}
.mfly .wing{transform-box:fill-box;animation:mflap .32s ease-in-out infinite alternate}
.mfly .wing.l{transform-origin:100% 50%}.mfly .wing.r{transform-origin:0 50%}
@keyframes mflap{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
@keyframes mbob{from{transform:translateY(-4px) rotate(-6deg)}to{transform:translateY(5px) rotate(6deg)}}
@keyframes mflight{0%{left:36%;top:14%}20%{left:55%;top:8%}40%{left:72%;top:20%}55%{left:80%;top:36%}72%{left:60%;top:40%}88%{left:30%;top:28%}100%{left:36%;top:14%}}
`;

function showGarden(){
  back = showHome;
  if (!document.getElementById("garden-css")){ const st = document.createElement("style"); st.id = "garden-css"; st.textContent = GARDEN_CSS; document.head.append(st); }
  screen(t("garden"), `<div class="page garden-page">
    <svg width="0" height="0" style="position:absolute"><defs><linearGradient id="leafg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ccc65"/><stop offset="1" stop-color="#33691e"/></linearGradient></defs></svg>
    <div class="stage" id="beds"><span class="mfly"><span class="bob" style="display:block">${MONARCH}</span></span></div>
    <div id="panel" class="card"><small>${t("gd_tap")}</small></div><div id="note"></div>
    <div class="card"><b>${t("gd_basket")}</b><div id="basket"></div></div></div>`, backButton());
  $("back").onclick = showHome;
  const beds = $("beds"), panel = $("panel");
  let data = null, chosen = 0, signature = "";

  const hoursTo = until => until ? (new Date(until) - new Date(data.now))/3600000 : 0;
  const span = h => h >= 48 ? t("gd_days").replace("{n}", Math.floor(h/24)) : t("gd_h").replace("{n}", Math.max(1, Math.floor(h)));
  const bloomed = p => p.state==="planted" && p.grown >= p.need;
  const mine = () => data.plots.filter(p => p.slot <= 2);
  // عدد الأيام المتبقية مستقل عن سرعة الوقت (وضع التجربة أو النهائي)
  const daysLeft = p => Math.ceil((p.need - p.grown) / (p.need / FLOWERS[p.flower]));

  const load = async()=>{
    const fresh = await rpc("garden_get");
    if (!beds.isConnected || !fresh) return;
    data = fresh;
    const next = JSON.stringify(mine().map(p => [p.state, p.flower, Math.floor(100*p.grown/(p.need||1)), hoursTo(p.water_until)>0, Math.floor(hoursTo(p.water_until)), hoursTo(p.food_until)>0])) + JSON.stringify(data.harvested);
    if (next!==signature){ signature = next; draw(); }
  };

  function draw(){
    beds.querySelectorAll(".field").forEach(x => x.remove());
    mine().forEach(p => {
      const b = el("button", "field f"+p.slot + (p.slot===chosen ? " on" : ""));
      const wet = hoursTo(p.water_until) > 0;
      b.innerHTML = fieldArt(p, wet, p.slot===chosen);
      const needs = p.state==="planted" && !bloomed(p) ? (wet ? "" : "💧") + (hoursTo(p.food_until)>0 ? "" : "🌿") : "";
      b.append(el("span","tag", p.state==="planted" ? t("f_"+p.flower) + (bloomed(p) ? " 🌸" : " "+Math.floor(100*p.grown/p.need)+"%") : t("gd_"+p.state)));
      if (needs) b.append(el("span","needs",needs));
      if (p.owners && p.owners.length) b.append(el("span","owners", "👤 " + p.owners.map(friendName).join(" + ")));
      b.dataset.slot = p.slot;
      b.onclick = ()=>{ chosen = p.slot; $("note").textContent = ""; draw(); };
      beds.append(b);
    });
    drawPanel();
    const got = Object.entries(data.harvested);
    $("basket").replaceChildren(el("small","wallet","⭐ "+t("gd_points")+": "+(data.points||0)), ...(got.length ? got.map(([id,n]) => {
      const x = el("span","picked"); x.innerHTML = flowerPic(id); x.append(el("small","",t("f_"+id)+" ×"+n)); return x;
    }) : [el("small","",t("gd_empty"))]));
  }

  const act = (btn, action, flower) => run(btn, async()=>{
    const slot = chosen, plot = mine().find(p => p.slot===slot), seen = plot && plot.flower ? (data.harvested[plot.flower]||0) : 0;
    const pts = plot && plot.flower ? Math.round((data.vip_price||200) * (.5 + .25 * (FLOWERS[plot.flower] - 21) / 39)) : 0;
    await rpc("garden_act", {p_slot:slot, p_action:action, p_flower:flower||null});
    ping();
    if (action==="plant" && plot && plot.owners && plot.owners.length > 1 && typeof pickWaitNote === "function"){ pickWaitNote(); await load(); return; }
    effect(slot, {clean:"🧹",till:"⛏️",plant:"🌱",water:"💧",feed:"✨",harvest:"💐"}[action]);
    await new Promise(ok => setTimeout(ok, 700));
    await load();
    if (action==="harvest") $("note").textContent = seen > 0 ? t("gd_points_got").replace("{n}", pts) : t("gd_picked");
  });
  function effect(slot, mark){
    const bed = beds.querySelector(`[data-slot="${slot}"]`);
    if (!bed) return;
    for (let i=0;i<7;i++){
      const drop = el("i","drop",mark);
      drop.style.left = 10 + Math.random()*70 + "%"; drop.style.animationDelay = i*.07 + "s";
      bed.append(drop); setTimeout(()=>drop.remove(), 1300);
    }
  }

  function drawPanel(){
    const p = mine().find(x => x.slot===chosen);
    if (!p) return;
    const button = (label, action, off) => { const b = el("button", off ? "alt" : "", label); b.disabled = off; b.onclick = ()=>act(b, action); return b; };
    if (p.state==="wild") return panel.replaceChildren(el("b","",t("gd_wild")), button(t("gd_do_clean"),"clean"));
    if (p.state==="clean") return panel.replaceChildren(el("b","",t("gd_clean")), button(t("gd_do_till"),"till"));
    if (p.state==="tilled"){
      const seeds = el("div","seeds");
      Object.entries(FLOWERS).forEach(([id,days]) => {
        const b = el("button","seed"); b.innerHTML = flowerPic(id);
        b.append(el("b","",t("f_"+id)+plusMark(["orchid","iris","lily","carnation"].includes(id))), el("small","",t("gd_days").replace("{n}",days)));
        b.onclick = ()=>act(b,"plant",id);
        seeds.append(b);
      });
      return panel.replaceChildren(el("b","",t("gd_do_plant")), seeds);
    }
    const title = el("b","",t("f_"+p.flower));
    if (bloomed(p)) return panel.replaceChildren(title, el("div","",t("gd_bloom")), button(t("gd_pick"),"harvest"));
    const bar = el("div","bar"), fill = el("i"), water = hoursTo(p.water_until), food = hoursTo(p.food_until);
    fill.style.width = Math.floor(100*p.grown/p.need) + "%"; bar.append(fill);
    const care = el("div","line");
    care.append(button(t("gd_water"), "water", water > 12), button(t("gd_feed"), "feed", food > 24));
    panel.replaceChildren(title, el("small","",t("gd_growth")+" "+Math.floor(100*p.grown/p.need)+"%"), bar,
      el("small","",t("gd_left").replace("{n}", daysLeft(p))),
      el("div","",water>0 ? t("gd_water_ok").replace("{t}",span(water)) : t("gd_water_no")),
      el("div","",food>0 ? t("gd_feed_ok").replace("{t}",span(food)) : t("gd_feed_no")), care);
  }

  onPing = ()=>{ if (beds.isConnected) load().catch(()=>{}); };
  const watch = setInterval(()=>{ if (!beds.isConnected) return clearInterval(watch); if (!document.hidden) load().catch(()=>{}); }, 8000);
  load().catch(fail);
}
