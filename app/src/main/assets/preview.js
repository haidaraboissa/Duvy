// 0.25: وضع التصفح: مستخدم بلا شريك يتفرج على التطبيق دون أن يفعّل شيئاً
Object.assign(T.ar, {"vp_browse": "👀 تصفّح التطبيق أولاً", "vp_title": "نظرة داخل ديوفي", "vp_banner": "أنت عم تتفرج على ديوفي. اربط شريكك لتفتح كل شي.", "vp_link": "اربط شريكي", "vp_invite": "💌 ادعُ شريكي", "vp_invite_text": "أنا على ديوفي، تطبيق صغير خاص لإلنا بس 💗 نزّله واربط معي.", "vp_locked": "اربط شريكك لتستخدم هالميزة", "vp_net": "ديوفي بحاجة إنترنت ليشتغل", "vp_sample": "محتوى تجريبي، مجرد لمحة", "vp_c1": "صباح الخير يا حبيبي ☀️", "vp_c2": "اشتقتلك من هلق 💗", "vp_c3": "شوف شو لقيتلك!", "vp_d_open": "محادثة خاصة لإنتو الاتنين بس: نص وصوت وصور وفيديو وملفات. كل شي بيبقى على تلفوناتكم.", "vp_d_nud": "ابعت «اشتقتلك» بلطف بأي وقت، بهدوء أو بمنبّه، وبتجيك وحدة بالمقابل.", "vp_d_loc": "شارك موقعك مع شريكك وقت ما بدك، بلمسة وحدة وبدون تتبع مستمر.", "vp_d_let": "اكتب أو سجّل رسالة اليوم بتوصل بيوم بتختاره، حتى بعد سنين.", "vp_d_drw": "ارسم أو اكتب أو اترك بصمة قبلة وابعتها. شريكك بيشوفها كم ثانية لما يفتح تلفونه.", "vp_d_gif": "ابعت هدايا صغيرة متحركة، حط وحدة جنب شريط الحالة، وبدّل نقاط الأزهار بهدايا مميزة.", "vp_d_games": "ألعاب بسيطة لإلكن: بتعرفني، هاد ولا هاد، خمّن رسمتي، النرد، حجرة ورقة مقص وغيرها.", "vp_d_garden": "ازرعوا حديقة مشتركة: نضّفوا وافلحوا وازرعوا واسقوا واقطفوا أزهار بتصير هدايا.", "vp_d_pet": "تبنّوا حيوان لطيف وربّوه سوا. أطعموه والعبوا معه وشوفوه يكبر وحتى يتمشى على شاشتك.", "vp_d_occ": "احفظوا أيامكم المميزة بمكان واحد وخدوا تذكير قبل كل وحدة.", "vp_d_mem": "خط زمني لأحلى لحظاتكم: صور ورسائل حلوة وهدايا حفظتوها.", "vp_d_ups": "مزعوجين من بعض وعالحب؟ شغّل هالوضع وخد تذكيرات لطيفة بلحظاتكم الحلوة.", "lang_t": "اللغة", "lang_auto": "تلقائي (لغة الجهاز)", "vp_copied": "اننسخ ✓"});
Object.assign(T.en, {"vp_browse": "👀 Browse the app first", "vp_title": "A look inside Duvy", "vp_banner": "You're previewing Duvy. Link your partner to unlock everything.", "vp_link": "Link my partner", "vp_invite": "💌 Invite my partner", "vp_invite_text": "I'm on Duvy, a private little app just for the two of us 💗 Install it and link with me.", "vp_locked": "Link your partner to use this", "vp_net": "Duvy needs an internet connection to work", "vp_sample": "Sample content, just a taste", "vp_c1": "Good morning my love ☀️", "vp_c2": "Miss you already 💗", "vp_c3": "Look what I found for you!", "vp_d_open": "A private chat for just the two of you: text, voice, photos, video and files. Everything stays on your phones.", "vp_d_nud": "Send a gentle \"miss you\" poke any time, quietly or with an alarm, and get one back.", "vp_d_loc": "Share your location with your partner when you choose to, one tap, no constant tracking.", "vp_d_let": "Write or record a message today that arrives on a day you pick, even years from now.", "vp_d_drw": "Draw, write or leave a kiss print and send it. Your partner sees it for a few seconds when they open their phone.", "vp_d_gif": "Send little animated gifts, put one next to your status bar, and trade flower points for special ones.", "vp_d_games": "Simple games for two: do you know me, this or that, guess my drawing, dice, rock paper scissors and more.", "vp_d_garden": "Grow a shared garden together: clean, till, plant, water and harvest flowers that turn into gifts.", "vp_d_pet": "Adopt a cute pet and raise it together. Feed it, play with it and watch it grow and even roam your screen.", "vp_d_occ": "Keep your special days in one place and get a reminder before each one.", "vp_d_mem": "A timeline of your best moments: photos, sweet messages and gifts you saved.", "vp_d_ups": "Quarrelling but still in love? Switch on this mode and get gentle reminders of your good moments.", "lang_t": "Language", "lang_auto": "Automatic (device language)", "vp_copied": "Copied ✓"});

(()=>{ const st = document.createElement("style"); st.textContent = `
.vp-banner{background:linear-gradient(135deg,var(--soft),#fff);border-radius:18px;padding:12px 14px;margin-bottom:12px;text-align:center;box-shadow:0 2px 6px #0002}
.vp-banner button{margin:6px 4px 0}
.vp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px}
.vp-det{text-align:center}.vp-det .big{width:96px;height:96px;margin:6px auto}.vp-det .big svg{width:100%;height:100%}
.vp-det p{line-height:1.6}.vp-sample{font-size:12px;opacity:.6;margin:10px 0 4px}
.vp-chat{display:flex;flex-direction:column;gap:6px}.vp-chat .msg{max-width:75%}
.vp-gifts{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}.vp-gifts .gi{width:64px;height:64px}
.vp-img{max-width:100%;border-radius:16px;box-shadow:0 2px 8px #0003}
.vp-pets{display:flex;gap:6px;justify-content:center}.vp-pets img{width:70px}
.vp-lock{opacity:.85;margin-top:14px}.vp-net{font-size:12px;opacity:.65;margin-top:10px}`; document.head.append(st); })();

const VP_SECTIONS = [["open","chat","vp_d_open"],["nud","nudges","vp_d_nud"],["loc","loc_t","vp_d_loc"],["let","letters","vp_d_let"],["drw","draw","vp_d_drw"],["gif","gifts","vp_d_gif"],["games","games","vp_d_games"],["garden","garden","vp_d_garden"],["pet","pet","vp_d_pet"],["occ","occ","vp_d_occ"],["mem","memories","vp_d_mem"],["ups","upset","vp_d_ups"]];

function vpInvite(btn){
  const text = t("vp_invite_text");
  if (navigator.share) navigator.share({text}).catch(()=>{});
  else if (navigator.clipboard) navigator.clipboard.writeText(text).then(()=>{ btn.textContent = t("vp_copied"); }).catch(()=>{});
}
function vpBanner(){
  const b = el("div","vp-banner", t("vp_banner"));
  const link = el("button","",t("vp_link")); link.onclick = showPair;
  const inv = el("button","alt",t("vp_invite")); inv.onclick = ()=>vpInvite(inv);
  b.append(el("br"), link, inv);
  return b;
}
function vpWatch(){
  const mine = timer;
  const go = async()=>{ try { const c = await rpc("my_couple"); if (timer!==mine) return; if (c) return route(); } catch(e){} if (timer===mine) timer = setTimeout(go, 4000); };
  timer = setTimeout(go, 4000);
}
function showPreview(){
  back = showPair;
  screen(t("vp_title"), `<div class="page"><div id="vp_b"></div><div class="vp-grid" id="vp_g"></div><div class="vp-net">${t("vp_net")}</div></div>`, backButton());
  $("back").onclick = showPair;
  $("vp_b").append(vpBanner());
  vpWatch();
  VP_SECTIONS.forEach(([id, key], i) => {
    const b = el("button","tile"), round = el("span","round");
    round.innerHTML = tint(ICONS[id], "icons", i);
    b.append(round, el("span","",t(key))); b.onclick = ()=>showPreviewSection(i); $("vp_g").append(b);
  });
}
function showPreviewSection(i){
  const [id, key, desc] = VP_SECTIONS[i];
  back = showPreview;
  screen(t(key), `<div class="page vp-det"><div class="big" id="vp_i"></div><p>${t(desc)}</p><div class="vp-sample">${t("vp_sample")}</div><div id="vp_s"></div>
    <button class="alt vp-lock" id="vp_l">🔒 ${t("vp_locked")}</button><div id="vp_b"></div></div>`, backButton());
  $("back").onclick = showPreview;
  $("vp_i").innerHTML = tint(ICONS[id], "icons", i);
  const s = $("vp_s");
  if (id === "open"){
    const c = el("div","vp-chat");
    [["vp_c1",0],["vp_c2",1],["vp_c3",0]].forEach(([k, me]) => c.append(el("div","msg"+(me?" me":""),t(k))));
    s.append(c);
  } else if (id === "gif"){
    const g = el("div","vp-gifts");
    ["heart","kiss","rose","bear","ring","moon","star","sun"].forEach(k => { try { g.append(giftView(k)); } catch(e){} });
    s.append(g);
  } else if (id === "garden"){
    const im = el("img","vp-img"); im.src = "garden.webp"; im.alt = ""; s.append(im);
  } else if (id === "pet"){
    const p = el("div","vp-pets");
    ["cat","dog","bear","rabbit"].forEach(k => { const im = el("img"); im.src = `pets/${k}_smile.webp`; im.alt = ""; p.append(im); });
    s.append(p);
  }
  vpWatch();
  $("vp_l").onclick = ()=>{ $("vp_b").replaceChildren(vpBanner()); };
}
(()=>{
  const orig = window.showPair;
  window.showPair = function(){
    orig();
    const page = document.querySelector(".page");
    if (!page || document.getElementById("vp_open")) return;
    const b = el("button","alt","" + t("vp_browse")); b.id = "vp_open"; b.onclick = showPreview;
    page.append(b);
  };
})();
