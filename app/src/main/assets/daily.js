/* Daily question + streak (couple mode). Questions are in the app; answers are stored by daily_answer(). */
Object.assign(T.ar, {dq_t:"سؤال اليوم", dq_streak:"سلسلة {n} 🔥", dq_ph:"اكتب جوابك…", dq_send:"إرسال", dq_wait:"لسا ما جاوب {n}", dq_mine:"جوابك", dq_theirs:"جواب {n}", dq_done:"جاوبتو الاثنين ✨", dq_hint:"جاوب لتشوف جواب شريكك", dq_fail:"ما انحفظ الجواب، جرب مرة تانية", dq_card:"💬 سؤال اليوم", dq_q:["شو أكتر شي بيعجبك فيّي؟", "شو أول شي لفت نظرك فيّي؟", "شو الذكرى يلي ما بتنساها معي؟", "لو بتسافر معي لأي مكان، وين بتروح؟", "شو الأكلة يلي بتحب نطبخها سوا؟", "شو الأغنية يلي بتذكرك فيّي؟", "شو أحلى هدية أخدتها بحياتك؟", "شو الشي يلي بيخليك تضحك أكتر شي معي؟", "شو حلمك الكبير يلي بدك نحققو سوا؟", "شو أكتر لحظة حسيت فيها إنك محبوب؟", "شو الشي الصغير يلي بعملو وبيفرحك؟", "لو عندنا يوم كامل فاضي، شو بدك نعمل؟", "شو أكتر عادة عندي بتحبها؟", "شو الفيلم يلي بدك نشوفو سوا؟", "شو كنت بتتخيل عني قبل ما نتعرف؟", "شو أحلى مكان قعدنا فيه سوا؟", "شو الشي يلي بتتمنى أعملو أكتر؟", "شو أكتر شي بيريحك لما تكون تعبان؟", "كيف بتوصف حبنا بكلمة وحدة؟", "شو أكتر شي تعلمتو مني؟", "شو الشي يلي بتتمنى نعملو بالسنة الجاية؟", "شو أحلى رسالة وصلتك مني؟", "شو بيخليك تحس بالأمان معي؟", "لو بتقدر تغير شي واحد بيومنا، شو بيكون؟", "شو الشي يلي بتحبو بصوتي؟", "شو أكتر لحظة ضحكنا فيها سوا؟", "شو الطقس المثالي لموعدنا؟", "شو أكتر شي بتفتقدو لما بنكون بعيد؟", "شو الأكلة يلي بتذكرك فيّي؟", "شو أحلى مفاجأة بتتمنى تاخدها؟", "شو أكتر شي بيميزنا عن غيرنا؟", "شو أول شي بتفكر فيه الصبح؟", "لو كتبت رسالة لنا بعد 10 سنين، شو بتكتب؟", "شو الشي يلي بتحب أسمعو منك أكتر؟", "شو أحلى شي بشخصيتي من وجهة نظرك؟", "شو الهواية يلي بتتمنى نجربها سوا؟", "شو أكتر شي بيخليك فخور فيّي؟", "شو الشي يلي بيخوفك وبتحب أكون جنبك فيه؟", "شو بتحب نعمل بالمساء بدل الموبايل؟", "شو المكان يلي بتحلم نسكن فيه؟", "شو أحلى ذكرى من طفولتك بدك تحكيلي ياها؟", "شو أكتر كلمة بتحب أناديك فيها؟", "شو أكتر شي بيحسسك إني فاهمك؟", "شو الشي يلي بدك نحتفل فيه سوا قريب؟", "لو كان عنا حيوان أليف، شو بتسميه؟", "شو الأغنية يلي بدك ترقص عليها معي؟", "شو أكتر يوم حسيت فيه إني دعمتك؟", "شو الشي يلي بتعتبرو سر نجاح علاقتنا؟", "شو الشي الصغير يلي بتحب نعملو كل يوم؟", "شو أكتر شي بتشكرني عليه؟"]});
Object.assign(T.en, {dq_t:"Question of the day", dq_streak:"{n}-day streak 🔥", dq_ph:"Write your answer…", dq_send:"Send", dq_wait:"{n} hasn't answered yet", dq_mine:"Your answer", dq_theirs:"{n}'s answer", dq_done:"You both answered ✨", dq_hint:"Answer to see your partner's reply", dq_fail:"Could not save, try again", dq_card:"💬 Question of the day", dq_q:["What do you like most about me?", "What was the first thing you noticed about me?", "Which memory with me can you never forget?", "If we could travel anywhere together, where would you go?", "What dish do you love cooking together?", "Which song reminds you of me?", "What is the best gift you have ever received?", "What makes you laugh the most with me?", "What big dream would you like us to achieve together?", "When did you feel the most loved?", "What little thing I do makes you happy?", "If we had a whole free day, what would you want to do?", "Which habit of mine do you like most?", "Which movie do you want us to watch together?", "What did you imagine about me before we met?", "What is the best place we have sat together?", "What do you wish I would do more often?", "What comforts you most when you are tired?", "Describe our love in one word.", "What is the most important thing you learned from me?", "What would you like us to do next year?", "What is the sweetest message I ever sent you?", "What makes you feel safe with me?", "If you could change one thing about our day, what would it be?", "What do you love about my voice?", "When did we laugh the hardest together?", "What is the perfect weather for our date?", "What do you miss most when we are apart?", "Which food reminds you of me?", "What is the best surprise you would love to get?", "What makes us different from everyone else?", "What is the first thing you think about in the morning?", "If you wrote a letter to us 10 years from now, what would it say?", "What do you love hearing from me the most?", "What is the best thing about my personality?", "What hobby would you like us to try together?", "What makes you proud of me?", "What scares you that you want me beside you for?", "What would you like us to do in the evening instead of using our phones?", "Where do you dream of living?", "What is a sweet childhood memory you would like to share with me?", "What nickname do you love me calling you?", "What makes you feel that I understand you?", "What would you like us to celebrate soon?", "If we had a pet, what would you name it?", "Which song would you like to dance to with me?", "When did you feel I supported you the most?", "What do you think is the secret of our relationship?", "What small thing would you like us to do every day?", "What are you most thankful to me for?"]});
const dqDay = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
const dqIndex = () => { const [y,m,d] = dqDay().split("-").map(Number); return Math.floor(Date.UTC(y,m-1,d)/86400000) % 50; };
const dqText = () => { const q = T[lang] && T[lang].dq_q || T.en.dq_q; return (Array.isArray(q) ? q : T.en.dq_q)[dqIndex()]; };
async function showDaily(){
  const {pop, card} = popup();
  const close = () => pop.remove();
  pop.onclick = e => { if (e.target === pop) close(); };
  card.append(el("b","",t("dq_t")));
  const q = el("p","",dqText()); card.append(q);
  const body = el("div"); card.append(body);
  const x = el("button","alt","✕"); x.onclick = close;
  const draw = async () => {
    let s; try { s = await rpc("daily_state", {p_day: dqDay()}); } catch(e){ body.textContent = t("dq_fail"); card.append(x); return; }
    body.replaceChildren();
    if (!s.mine){
      const ta = el("textarea"); ta.rows = 3; ta.maxLength = 500; ta.placeholder = t("dq_ph");
      const go = el("button","",t("dq_send"));
      go.onclick = () => run(go, async()=>{ if (!ta.value.trim()) return; try { await rpc("daily_answer", {p_day: dqDay(), p_text: ta.value}); } catch(e){ throw new Error(t("dq_fail")); } await draw(); });
      body.append(ta, go, el("small","",t("dq_hint")));
      if (s.partner_done) body.append(el("small","","✔ " + couple.partner_name));
    } else {
      body.append(el("small","",t("dq_mine")), el("div","said",s.mine));
      if (s.theirs) body.append(el("small","",t("dq_theirs").replace("{n}", couple.partner_name)), el("div","said",s.theirs), el("p","",t("dq_done")));
      else body.append(el("p","",t("dq_wait").replace("{n}", couple.partner_name)));
    }
    if (s.streak > 0) body.append(el("p","",t("dq_streak").replace("{n}", s.streak)));
    card.append(x);
  };
  card.append(x); await draw();
}
{
  const open = window.showHome;
  window.showHome = function(){
    open.apply(this, arguments);
    const note = $("note"); if (!note || $("dq_btn")) return;
    const b = el("button","alt",t("dq_card")); b.id = "dq_btn"; b.onclick = showDaily;
    const g = $("grid"); (g || note).before(b);
    rpc("daily_state", {p_day: dqDay()}).then(s => { if (!document.body.contains(b)) return; if (!s.mine) b.textContent = t("dq_card") + " •"; if (s.streak > 0) b.textContent += "  🔥" + s.streak; }).catch(()=>{});
  };
}
{ const st = document.createElement("style"); st.textContent = "#pop small{display:block;margin:8px 0}#pop textarea{width:100%;box-sizing:border-box;margin-bottom:8px}"; document.head.append(st); }
{ const st = document.createElement("style"); st.textContent = "#dq_btn,#jar_btn{padding:6px 14px;min-height:0;font-size:14px;font-weight:700;border-radius:18px;background:rgba(255,255,255,.42)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.55)!important;box-shadow:0 2px 10px #0002!important;color:var(--accent)!important;text-shadow:0 1px 2px #fff8;margin:0 8px}html[data-dark] #dq_btn,html[data-dark] #jar_btn{background:rgba(255,255,255,.12)!important;border-color:rgba(255,255,255,.2)!important;text-shadow:none}"; document.head.append(st); }
