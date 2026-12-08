// 0.20: الحيوان العائم فوق الشاشة + صورة بجانب البطارية (أندرويد فقط)
Object.assign(T.ar, {fl_open:"📱 عرض الحيوان على الشاشة",fl_title:"الحيوان على الشاشة",fl_only:"هالميزة بتشتغل فقط بتطبيق الأندرويد",
  fl_pet:"🐾 الحيوان العائم",fl_pet_d:"بيتجول فوق الشاشة الرئيسية وفوق التطبيقات، بينام ويلعب، وبيحكيك لما يوصل إشعار. المسه ليفرح، اضغط مطوّلاً ليفتح التطبيق، واسحبه لعلامة ✕ تحت ليختفي.",
  fl_on:"تشغيل",fl_off:"إيقاف",fl_size:"الحجم",fl_perm:"لازم تسمح للتطبيق بالظهور فوق التطبيقات الأخرى، ارجع بعدها واضغط تشغيل",
  fl_need:"اعمل ربط الحساب أولاً",fl_bat:"🔋 بجانب البطارية (على شاشة الموبايل)",fl_bat_d:"صورة أو عبارة صغيرة بجانب بطارية شريط الحالة. كبّرها وحرّكها لتصير مكانها بالضبط.",
  fl_none:"بدون",fl_text:"أو اكتب عبارة (مثلاً: بحبك)",fl_x:"المسافة من الطرف",fl_y:"الارتفاع",
  fl_help:"إذا ما ظهر شي: من إعدادات الجهاز فعّل «العرض فوق التطبيقات» و«التشغيل التلقائي» وبعض الأجهزة (شاومي، هواوي، أوبو) بتحتاج تسمح بالعمل بالخلفية."});
Object.assign(T.en, {fl_open:"📱 Show pet on screen",fl_title:"Pet on screen",fl_only:"This only works in the Android app",
  fl_pet:"🐾 Floating pet",fl_pet_d:"Roams over your home screen and other apps, sleeps, plays and talks when a notification arrives. Tap to cheer, long-press to open the app, drag it to the ✕ to remove it.",
  fl_on:"Turn on",fl_off:"Turn off",fl_size:"Size",fl_perm:"Allow Duvy to display over other apps, then come back and tap Turn on",
  fl_need:"Link your account first",fl_bat:"🔋 Next to the battery",fl_bat_d:"A small picture or phrase beside the status-bar battery. Resize and move it until it fits.",
  fl_none:"None",fl_text:"Or type a phrase (e.g. love you)",fl_x:"Distance from edge",fl_y:"Height",
  fl_help:"If nothing shows: enable “Display over other apps” and autostart in device settings. Some phones (Xiaomi, Huawei, Oppo) also need background activity allowed."});

function floatGet(){ try { return JSON.parse(native({cmd:"floaty_get"})) || {}; } catch(e){ return {}; } }
function floatSet(set){ return native({cmd:"floaty", set}); }
function syncFloat(kind){
  if (location.host !== "appassets.duvy" || !kind) return;
  const f = floatGet(); if (f.pet_on && f.pet_kind !== kind) floatSet({pet_kind:kind});
}

function showFloat(){
  back = showPet;
  screen(t("fl_title"), `<div class="page" id="flt"></div>`, backButton());
  $("back").onclick = showPet;
  const page = $("flt");
  if (location.host !== "appassets.duvy"){ page.append(el("div","card",t("fl_only"))); return; }
  const f = floatGet();
  const slider = (label, key, min, max, val, after)=>{
    const row = el("label","", label+": "), r = el("input"); r.type = "range"; r.min = min; r.max = max; r.value = val;
    r.onchange = ()=>{ floatSet({[key]:+r.value}); if (after) after(); }; row.append(r); return row;
  };
  const petCard = el("div","card"), pb = el("button","", t(f.pet_on ? "fl_off" : "fl_on"));
  pb.onclick = ()=>{
    const on = !f.pet_on;
    if (on){
      const st = deviceStatus();
      if (!st || !st.device){ toast(t("fl_need"), ()=>{}); return; }
      if (!st.overlay){ native({cmd:"overlay"}); toast(t("fl_perm"), ()=>{}); return; }
      const k = (window.__petKind) || f.pet_kind || "cat";
      floatSet({pet_on:true, pet_kind:k});
    } else floatSet({pet_on:false});
    showFloat();
  };
  petCard.append(el("b","",t("fl_pet")), el("small","",t("fl_pet_d")), pb, slider(t("fl_size"), "pet_size", 60, 160, f.pet_size||90));
  page.append(petCard, el("small","",t("fl_help")));
}

// بطاقة صورة البطارية: تظهر بقسم الهدايا
function batteryCard(){
  const card = el("div","card");
  const slider = (label, key, min, max, val)=>{
    const row = el("label","", label+": "), r = el("input"); r.type = "range"; r.min = min; r.max = max; r.value = val;
    r.onchange = ()=>floatSet({[key]:+r.value}); row.append(r); return row;
  };
  const render = ()=>{
    const f = floatGet(), grid = el("div","kinds");
    const pickImg = k => { floatSet({bat_img:k, bat_text:"", bat_on:true}); render(); };
    const none = el("button","alt"+(!f.bat_img?" on":""), t("fl_none")); none.onclick = ()=>{ floatSet({bat_img:"", bat_on:!!f.bat_text}); render(); }; grid.append(none);
    Object.keys(GIFT_IMG).forEach(k=>{
      const b = el("button","alt"+(f.bat_img===k?" on":"")), i = el("img"); i.src = GIFT_IMG[k]; i.style.width = "30px"; i.style.height = "30px"; b.append(i);
      b.onclick = ()=>pickImg(k); grid.append(b);
    });
    const txt = el("input"); txt.maxLength = 12; txt.placeholder = t("fl_text"); txt.value = f.bat_text||"";
    txt.onchange = ()=>{ floatSet({bat_text:txt.value.trim(), bat_img:"", bat_on:true}); render(); };
    const bo = el("button","alt", t(f.bat_on ? "fl_off" : "fl_on"));
    bo.onclick = ()=>{
      if (!f.bat_on){ const st = deviceStatus(); if (!st || !st.device){ toast(t("fl_need"), ()=>{}); return; } if (!st.overlay){ native({cmd:"overlay"}); toast(t("fl_perm"), ()=>{}); return; } }
      floatSet({bat_on:!f.bat_on}); render();
    };
    card.replaceChildren(el("b","",t("fl_bat")), el("small","",t("fl_bat_d")), grid, txt,
      slider(t("fl_size"), "bat_size", 12, 48, f.bat_size||22), slider(t("fl_x"), "bat_x", 0, 220, f.bat_x==null?56:f.bat_x),
      slider(t("fl_y"), "bat_y", 0, 40, f.bat_y==null?2:f.bat_y), bo);
  };
  render();
  return card;
}
{ const _gifts = showGifts;
  showGifts = function(){ _gifts(); if (location.host !== "appassets.duvy") return; const pg = document.querySelector("#shop"); if (pg && pg.parentElement) pg.parentElement.append(batteryCard()); }; }
