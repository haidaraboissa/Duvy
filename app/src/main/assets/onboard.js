// 0.60: الشروط وحد 18، جولة تعريفية، دعوة الشريك، تواصل وتقييم، تحسينات شاشة الدخول
Object.assign(T.ar, {pass2_ph:"أعد كتابة كلمة السر", pass_mismatch:"كلمتا السر غير متطابقتين", id_ph:"البريد الإلكتروني", code_ph:"رمز شريكك", terms_lbl:"أوافق على سياسة الخصوصية وعمري 18 سنة أو أكثر", terms_need:"لازم توافق على الشروط لتكمل", age18:"Duvy للبالغين 18 سنة وما فوق",
  tr_1t:"دردشة لإلنا الاثنين بس", tr_1d:"مساحة خاصة إلك ولشريكك: رسائل وصور وصوت وذكريات.", tr_2t:"اهتموا بأشياء سوا", tr_2d:"ازرعوا حديقة، وربّوا حيوان، والعبوا ألعاب تقرّبكم.", tr_3t:"فاجئوا بعض", tr_3d:"ابعتوا هدايا ورسومات ورسائل بتنفتح بالمستقبل.", tr_4t:"جاهزين للربط؟", tr_4d:"اعمل رمز وابعتو لشريكك، أو اكتب الرمز اللي وصلك منه.", tr_next:"التالي", tr_skip:"تخطّي", tr_go:"يلا نبدأ",
  inv_btn:"ادعُ شريكك", inv_text:"تعال نحكي عبر Duvy 💞 نزّل التطبيق: {url} وادخل رمز الربط: {code}", inv_btn_f:"شارك الدعوة", inv_text_f:"تعال نكون أصدقاء على Duvy 🎉 نزّل التطبيق: {url} وادخل رمز الدعوة: {code}", ct_btn:"تواصل معنا", rate_btn:"قيّم Duvy"});
Object.assign(T.en, {pass2_ph:"Repeat the password", pass_mismatch:"The two passwords do not match", id_ph:"Email address", code_ph:"Your partner's code", terms_lbl:"I agree to the Privacy Policy and I am 18 or older", terms_need:"Please accept the terms to continue", age18:"Duvy is for adults 18 and over",
  tr_1t:"A chat just for two", tr_1d:"A private space for you and your partner: messages, photos, voice and memories.", tr_2t:"Care for things together", tr_2d:"Grow a garden, look after a pet and play games that bring you closer.", tr_3t:"Surprise each other", tr_3d:"Send gifts, drawings and letters that open in the future.", tr_4t:"Ready to link?", tr_4d:"Create a code and send it to your partner, or enter the code they sent you.", tr_next:"Next", tr_skip:"Skip", tr_go:"Let's start",
  inv_btn:"Invite your partner", inv_text:"Let's chat on Duvy 💞 Install the app: {url} and enter my link code: {code}", inv_btn_f:"Share invite", inv_text_f:"Join me on Duvy 🎉 Install the app: {url} and enter invite code: {code}", ct_btn:"Contact us", rate_btn:"Rate Duvy"});
Object.entries({
  de:["Ich stimme der Datenschutzerklärung zu und bin mindestens 18 Jahre alt","Bitte stimme den Bedingungen zu","Duvy ist nur für Erwachsene ab 18"],
  es:["Acepto la política de privacidad y tengo 18 años o más","Acepta las condiciones para continuar","Duvy es solo para mayores de 18 años"],
  fa:["سیاست حفظ حریم خصوصی را می‌پذیرم و ۱۸ سال یا بیشتر دارم","برای ادامه باید شرایط را بپذیرید","Duvy فقط برای بزرگسالان ۱۸ سال به بالا است"],
  fr:["J'accepte la politique de confidentialité et j'ai 18 ans ou plus","Acceptez les conditions pour continuer","Duvy est réservé aux adultes de 18 ans et plus"],
  hi:["मैं गोपनीयता नीति से सहमत हूँ और मेरी उम्र 18 वर्ष या अधिक है","जारी रखने के लिए शर्तें स्वीकार करें","Duvy केवल 18 वर्ष या उससे अधिक उम्र के लिए है"],
  id:["Saya setuju dengan Kebijakan Privasi dan berusia 18 tahun atau lebih","Setujui ketentuan untuk melanjutkan","Duvy hanya untuk dewasa 18 tahun ke atas"],
  ja:["プライバシーポリシーに同意し、18歳以上です","続けるには同意が必要です","Duvy は18歳以上の方のみご利用いただけます"],
  ko:["개인정보 처리방침에 동의하며 18세 이상입니다","계속하려면 약관에 동의해 주세요","Duvy는 18세 이상 성인만 사용할 수 있어요"],
  pt:["Concordo com a Política de Privacidade e tenho 18 anos ou mais","Aceite os termos para continuar","O Duvy é só para maiores de 18 anos"],
  ru:["Я согласен с политикой конфиденциальности и мне есть 18 лет","Примите условия, чтобы продолжить","Duvy только для совершеннолетних, от 18 лет"],
  tr:["Gizlilik Politikası'nı kabul ediyorum ve 18 yaşından büyüğüm","Devam etmek için şartları kabul et","Duvy yalnızca 18 yaş üstü içindir"],
  zh:["我同意隐私政策，并且已年满 18 岁","请先同意条款再继续","Duvy 仅限 18 岁及以上成年人使用"]
}).forEach(([l,[a,b,c]]) => { if (T[l]) Object.assign(T[l], {terms_lbl:a, terms_need:b, age18:c}); });

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.duvy.app";
const nat = c => (typeof native === "function") ? native(c) : "no";
const scrim = () => { const a = $("app"); if (a) a.classList.add("scrim"); };
const addCss = css => { const st = document.createElement("style"); st.textContent = css; document.head.append(st); };
addCss("#app.scrim .page{background:rgba(255,255,255,.78);border-radius:22px;margin:12px;padding:18px 14px}#app.scrim .page small{opacity:.85}.terms{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.5}.terms input{width:20px;height:20px;flex:none;margin-top:2px}");

// ---- شاشة الدخول
{
  const open = window.showAuth;
  window.showAuth = function(signup = !localStorage.getItem("hasAccount")){
    open.call(this, signup); scrim();
    const id = $("ident"); if (id) id.placeholder = t("id_ph");
    if (!signup) return;
    const go = $("go"); if (!go) return;
    const orig = go.onclick;
    const p2 = document.createElement("input"); p2.type = "password"; p2.id = "pass2"; p2.dir = "ltr"; p2.placeholder = t("pass2_ph"); p2.autocomplete = "new-password";
    $("pass").after(p2);
    const row = el("label","terms"), box = document.createElement("input");
    box.type = "checkbox"; box.id = "agree"; row.append(box, el("span","",t("terms_lbl")));
    const pp = el("button","alt",t("pp_btn")); pp.type = "button";
    pp.onclick = () => nat({cmd:"openurl", url:"https://haidaraboissa.github.io/Duvy/privacy.html"});
    go.before(row, pp);
    go.onclick = e => { if ($("pass").value !== p2.value){ const er = $("err"); if (er) er.textContent = t("pass_mismatch"); return; }
      if (!box.checked){ const er = $("err"); if (er) er.textContent = t("terms_need"); return; } return orig.call(go, e); };
  };
}
// ---- الملف الشخصي: حد 18
{
  const open = window.showProfile;
  window.showProfile = function(){
    open.apply(this, arguments); scrim();
    const save = $("save"), orig = save.onclick;
    save.onclick = e => {
      const v = $("birth").value;
      if (v){ const b = new Date(v), n = new Date(); let age = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) age--;
        if (age < 18){ const er = $("err"); if (er) er.textContent = t("age18"); return; } }
      return orig.call(save, e);
    };
  };
}
// ---- شاشة الربط: جولة تعريفية، دعوة الشريك
function showTour(done){
  const steps = [1,2,3,4]; let i = 0;
  const draw = () => {
    screen("Duvy", `<div class="page" style="text-align:center;align-items:center"><div style="font-size:56px">${["💬","🌱","🎁","🔗"][i]}</div>
      <h2>${t("tr_"+steps[i]+"t")}</h2><p>${t("tr_"+steps[i]+"d")}</p>
      <div>${steps.map((_,k)=>k===i?"●":"○").join(" ")}</div>
      <button id="tn">${t(i===3?"tr_go":"tr_next")}</button><button class="alt" id="ts">${t("tr_skip")}</button></div>`);
    scrim();
    const end = () => { try { localStorage.setItem("tourDone","1"); } catch(e){} done(); };
    $("tn").onclick = () => i === 3 ? end() : (i++, draw());
    $("ts").onclick = end;
  };
  draw();
}
{
  const open = window.showPair;
  window.showPair = function(){
    if (!localStorage.getItem("tourDone")){ back = null; return showTour(() => window.showPair()); }
    open.apply(this, arguments); scrim();
    const code = $("code"); if (code) code.placeholder = t("code_ph");
    const mine = $("mine"); if (!mine) return;
    new MutationObserver(() => {
      const shown = $("shown"); if (!shown || $("invite")) return;
      const b = el("button","alt",t("inv_btn")); b.id = "invite";
      b.onclick = () => nat({cmd:"share", text:t("inv_text").replace("{url}", PLAY_URL).replace("{code}", shown.textContent)});
      mine.append(b);
    }).observe(mine, {childList:true, subtree:true});
  };
}
// ---- الإعدادات: تواصل وتقييم
const addHelpButtons = () => {
  const out = $("out"); if (!out || $("b_ct")) return;
  const c = el("button","alt",t("ct_btn")); c.id = "b_ct"; c.onclick = () => nat({cmd:"mail", subject:""});
  const r = el("button","alt",t("rate_btn")); r.id = "b_rate"; r.onclick = () => nat({cmd:"openurl", url:PLAY_URL});
  out.parentNode.append(c, r);
};
for (const name of ["showSettings", "showFriendSettings"]){
  const open = window[name];
  window[name] = function(){ open.apply(this, arguments); addHelpButtons(); };
}
