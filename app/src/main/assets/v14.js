// 0.14: دردشة أحدث، هدايا جديدة، مناسبات بتذكير
const PLANE = `<svg class="arr" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M21 3L10.5 13.5"/><path d="M21 3l-6.500 18-4-7.500L3 9.500z" fill="currentColor" fill-opacity=".22"/></svg>`;
const ICO_RADIO = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="3.500" fill="currentColor" fill-opacity=".18"/><path d="M7 8l10-5"/><circle cx="16.500" cy="14" r="2.600"/><path d="M6.500 12.500h4M6.500 15.500h4"/></svg>`;
const ICO_SONG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.500" cy="10.500" r="6.500" fill="currentColor" fill-opacity=".18"/><path d="M15.500 15.500L21 21"/><path d="M12.500 7.500v5.300"/><circle cx="11" cy="12.800" r="1.500" fill="currentColor"/><path d="M12.500 7.500l2.200 1"/></svg>`;
const ICO_BACK = `<svg class="arr" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;
const ICO_HEART = `<svg viewBox="0 0 32 32" width="30" height="30"><defs><linearGradient id="th" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--h1)"/><stop offset="1" stop-color="var(--h2)"/></linearGradient></defs><path d="M16 28C5 20.500 3 14 4.500 9.500 6.500 4.500 12.500 4 16 9c3.500-5 9.500-4.500 11.500.5C29 14 27 20.500 16 28z" fill="url(#th)" stroke="var(--h3)" stroke-width="1.200"/><path d="M9 10c1-2 3-2.600 4.500-1.600" stroke="#fff" stroke-opacity=".7" stroke-width="1.600" fill="none" stroke-linecap="round"/></svg>`;
const ICO_CAL = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.500" y="5" width="17" height="15.500" rx="3.500" fill="currentColor" fill-opacity=".14"/><path d="M8 3v4M16 3v4M3.500 10h17"/><path d="M12 18c-2.600-1.800-3.200-3.200-2.700-4.300.5-1 1.900-1 2.700.1.800-1.100 2.200-1.100 2.700-.1.500 1.100-.1 2.500-2.700 4.300z" fill="currentColor"/></svg>`;
const ICO_BELL = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 17V11a6 6 0 0112 0v6l1.500 2h-15z"/><path d="M10 21h4"/></svg>`;

// أيقونات هدايا جديدة بتدرجات حديثة
const g = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const GIFT_ART = {
  ring: `<svg viewBox="0 0 48 48"><defs>${g("gr1","#fff3b0","#e0a526")}${g("gr2","#e8fbff","#4cc9f0")}</defs><circle cx="24" cy="30" r="12" fill="none" stroke="url(#gr1)" stroke-width="5"/><path d="M17 12l4-6h6l4 6-7 9z" fill="url(#gr2)" stroke="#fff" stroke-width="1.200"/><path d="M21 6l3 15M27 6l-3 15M17 12h14" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/></svg>`,
  gem: `<svg viewBox="0 0 48 48"><defs>${g("gg1","#ffd1f0","#c13bd6")}</defs><path d="M10 17l6-8h16l6 8-14 23z" fill="url(#gg1)" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/><path d="M10 17h28M16 9l8 31M32 9l-8 31M16 9l-6 8M32 9l6 8" stroke="#fff" stroke-opacity=".75" stroke-width="1" fill="none"/></svg>`,
  crown: `<svg viewBox="0 0 48 48"><defs>${g("gc1","#fff0a0","#e8a317")}</defs><path d="M7 34L5 14l11 9 8-14 8 14 11-9-2 20z" fill="url(#gc1)" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/><rect x="7" y="35" width="34" height="5" rx="2.500" fill="url(#gc1)" stroke="#fff" stroke-width="1.200"/><circle cx="24" cy="28" r="2.600" fill="#ff5c8a"/></svg>`,
  moon: `<svg viewBox="0 0 48 48"><defs>${g("gm1","#fff6c9","#f2b63d")}</defs><path d="M33 6a19 19 0 1010 27A15 15 0 0133 6z" fill="url(#gm1)" stroke="#fff" stroke-width="1.200"/><path d="M38 9l1.200 2.800 2.800 1.200-2.800 1.200L38 17l-1.200-2.800-2.800-1.200 2.800-1.200z" fill="#fff"/></svg>`,
  star: `<svg viewBox="0 0 48 48"><defs>${g("gs1","#fff4a8","#ff9f1c")}</defs><path d="M24 4l6 13 14 1.800-10.300 9.700 2.700 14L24 35.500 11.600 42.500l2.700-14L4 18.800 18 17z" fill="url(#gs1)" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>`,
  lock: `<svg viewBox="0 0 48 48"><defs>${g("gl1","#ff9db8","#d6285f")}</defs><path d="M15 21v-6a9 9 0 0118 0v6" fill="none" stroke="#b9bfc9" stroke-width="4.500" stroke-linecap="round"/><rect x="9" y="20" width="30" height="22" rx="7" fill="url(#gl1)" stroke="#fff" stroke-width="1.500"/><path d="M24 36c-5-3.500-6-6-5-8 1-1.800 3.800-1.800 5 .3 1.200-2.100 4-2.100 5-.3 1 2-.0 4.500-5 8z" fill="#fff"/></svg>`,
  key: `<svg viewBox="0 0 48 48"><defs>${g("gk1","#fff0a0","#e8a317")}</defs><circle cx="15" cy="17" r="10" fill="none" stroke="url(#gk1)" stroke-width="5"/><path d="M22 24l18 18M33 35l5-5M38 40l4-4" stroke="url(#gk1)" stroke-width="5" stroke-linecap="round"/><path d="M15 21c-3-2-3.600-3.500-3-4.600.6-1.100 2.300-1.100 3 .2.700-1.300 2.400-1.300 3-.2.600 1.100 0 2.600-3 4.600z" fill="#ff5c8a"/></svg>`,
  balloon: `<svg viewBox="0 0 48 48"><defs>${g("gb1","#ff9db8","#e0245e")}</defs><path d="M24 3C14 3 9 11 9 18c0 9 8 16 15 18 7-2 15-9 15-18C39 11 34 3 24 3z" fill="url(#gb1)" stroke="#fff" stroke-width="1.200"/><path d="M17 11c2-3 5-4 7-4" stroke="#fff" stroke-opacity=".8" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M21 36l3 3 3-3z" fill="#e0245e"/><path d="M24 39c-3 3 3 5 0 8" stroke="#8a8f99" stroke-width="1.400" fill="none"/></svg>`
};
const GIFT_SVG = ["ring","gem","crown","moon","star","lock","key","balloon"];
const GIFT_EMOJI = {cake:"🎂", choc:"🍫", coffee:"☕", cloud:"☁️", sun:"🌞", ribbon:"🎀"};
const GIFT_WORDS = 12;

Object.assign(T.ar, {back:ICO_BACK, edit:"✏️ تعديل", editing:"تعديل الرسالة، ثم اضغط إرسال", edited:"معدّلة", not_edit:"ما بتنعدل هالرسالة",
  box:"صندوقي", none:"لا يوجد شيء حتى الآن", send_draw:"أرسلها", draw_hint:"تظهر لشريكك خمس ثوانٍ عند فتحه التطبيق", draw_left:"المتبقي لك اليوم",
  gk_ring:"خاتم", gk_gem:"جوهرة", gk_crown:"تاج", gk_moon:"قمر", gk_star:"نجمة", gk_lock:"قفل القلب", gk_key:"مفتاح قلبي", gk_balloon:"بالون",
  gk_cake:"قالب حلوى", gk_choc:"شوكولا", gk_coffee:"قهوة", gk_cloud:"غيمة", gk_sun:"شمس", gk_ribbon:"فيونكة",
  gk_heart:"قلب", gk_kiss:"قبلة", gk_bear:"دبدوب", gk_rose:"وردة", gk_letter:"رسالة", gk_bouquet:"باقة", gk_love:"كلمة حب", gk_miss:"اشتياق", gk_word:"كلمة شاعرية",
  occ_remind:"التنبيه", rm_none:"بدون تنبيه", rm_day:"في يوم المناسبة", rm_before:"قبلها بيوم", rm_custom:"وقت أحدده", rm_time:"الساعة", rm_set:"سيصلك تنبيه", n_occasion:"🗓️ مناسبة قريبة، افتح ديوفي", occ_on:"اليوم", occ_pick:"اختر موعد التنبيه",
  g_w1:"في قلبي مكانٌ لا يسكنه سواك", g_w2:"كلّما رأيتك أحببتُ الدنيا أكثر", g_w3:"أنا بخير ما دام قلبك بخير", g_w4:"يا أجمل صدفةٍ في عمري", g_w5:"وجودك يشبه الوطن",
  g_w6:"حبّك صار بيتي وأماني", g_w7:"أحبك أكثر مما تتسع له الكلمات", g_w8:"كل الطرق تؤدي إليك", g_w9:"اشتقتُ إليك حتى ضاق بي الشوق", g_w10:"يا أجمل أقداري", g_w11:"معك صار للأيام معنى", g_w12:"لو عاد بي الزمن لاخترتك من جديد"});
Object.assign(T.en, {back:ICO_BACK, edit:"✏️ Edit", editing:"Editing message, then press send", edited:"edited", not_edit:"This message can't be edited",
  box:"My box", none:"Nothing here yet", send_draw:"Send", draw_hint:"Your partner sees it for 5 seconds when opening the app", draw_left:"Left for you today",
  gk_ring:"Ring", gk_gem:"Gem", gk_crown:"Crown", gk_moon:"Moon", gk_star:"Star", gk_lock:"Heart lock", gk_key:"Key to my heart", gk_balloon:"Balloon",
  gk_cake:"Cake", gk_choc:"Chocolate", gk_coffee:"Coffee", gk_cloud:"Cloud", gk_sun:"Sun", gk_ribbon:"Ribbon",
  gk_heart:"Heart", gk_kiss:"Kiss", gk_bear:"Teddy", gk_rose:"Rose", gk_letter:"Letter", gk_bouquet:"Bouquet", gk_love:"Love words", gk_miss:"Missing you", gk_word:"Poetic words",
  occ_remind:"Reminder", rm_none:"No reminder", rm_day:"On the day", rm_before:"The day before", rm_custom:"Pick a time", rm_time:"At", rm_set:"You'll get a reminder", n_occasion:"🗓️ An occasion is coming, open Duvy", occ_on:"Today", occ_pick:"Pick the reminder time",
  g_w1:"There is a place in my heart only you can live in", g_w2:"Every time I see you, I love the world more", g_w3:"I'm fine as long as your heart is fine", g_w4:"The loveliest coincidence of my life", g_w5:"Your presence feels like home",
  g_w6:"Your love became my home and my safety", g_w7:"I love you more than words can hold", g_w8:"All roads lead to you", g_w9:"I miss you until longing runs out of room", g_w10:"My most beautiful destiny", g_w11:"With you, days have meaning", g_w12:"If time turned back, I'd choose you again"});

const style14 = document.createElement("style");
style14.textContent = `
html[dir=ltr] .arr.flip,html:not([dir=rtl]) #back .arr{transform:scaleX(-1)}
html[dir=rtl] #send .arr{transform:scaleX(-1)}
html #app header button.ico{width:40px;height:40px;padding:0;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;font-size:0}
html #app header button.ico svg{display:block}
html #app header.talk{gap:6px}
html #app footer button.plane{width:46px;height:46px;border-radius:50%;padding:0;display:inline-flex;align-items:center;justify-content:center;font-size:0}
html #app button.touch{inset-inline-end:0;top:50%;bottom:auto;transform:translateY(-50%);width:44px;height:56px;border-radius:0;border-start-start-radius:28px;border-end-start-radius:28px;border-inline-end:0;display:flex;align-items:center;justify-content:center;padding:0;font-size:0;box-shadow:0 6px 18px #0003;animation:tpulse 2.400s ease-in-out infinite}
html #app button.touch:active:not(:disabled){transform:translateY(-50%) scale(.92)}
@keyframes tpulse{0%,100%{box-shadow:0 6px 18px #0003}50%{box-shadow:0 6px 24px var(--accent)}}
.gifts{grid-template-columns:repeat(3,1fr)!important;gap:10px!important}
html #app button.gift{aspect-ratio:auto;border-radius:20px;padding:12px 4px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:34px;overflow:visible;min-height:92px;border:1px solid #ffffff66}
html #app button.gift .gi{display:flex;width:46px;height:46px;align-items:center;justify-content:center}
html #app button.gift .gi svg{width:50px;height:50px;filter:drop-shadow(0 3px 4px #0003)}
html #app button.gift small{font-size:11px;line-height:1.2;font-weight:600;opacity:.85;text-align:center;padding:0 2px}
html #app button.gift .wtxt{font-family:inherit;font-size:12px;line-height:1.5;font-weight:600;color:var(--ink);padding:4px 6px}
html #app button.gift.words{grid-column:span 3;flex-direction:row;min-height:52px;border-radius:18px;padding:10px 14px}
.featured .gi svg{width:64px;height:64px}
.box-note{display:block;opacity:.8;font-size:12px;margin:2px 0 6px}
html #app .occ-card{flex-direction:row!important;text-align:start;}
.occ-card{display:flex;gap:12px;align-items:center;border-radius:22px!important;padding:14px!important}
.occ-card .oc-day{min-width:62px;height:66px;border-radius:18px;background:var(--accent);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;line-height:1.1;box-shadow:0 6px 14px #0002}
.occ-card .oc-day span{font-size:24px}.occ-card .oc-day small{font-size:10px;opacity:.9}
.occ-card .oc-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.occ-card .oc-body b{font-size:16px}.occ-card .oc-body em{font-style:normal;font-size:12px;opacity:.75;display:flex;gap:4px;align-items:center}
.occ-card.past{opacity:.6}.occ-card.today .oc-day{background:linear-gradient(135deg,#ffb703,#fb5607)}
.occ-form{display:flex;flex-direction:column;gap:8px;border-radius:22px!important;padding:14px!important}
.occ-form .row{display:flex;gap:8px;align-items:center}.occ-form .row>*{flex:1;min-width:0}
.hint-line{font-size:12px;opacity:.75}
.draw-send{display:flex;flex-direction:column;gap:4px;align-items:stretch}
.draw-send small{text-align:center;opacity:.8}
`;
document.head.append(style14);

// تنبيه داخل التطبيق بموعد المناسبة (والإشعار الخارجي يأتي من الخدمة)
async function checkOccasions(mine){
  const iso = new Date().toISOString(), today = new Date(Date.now()-86400000).toISOString().slice(0,10);
  const rows = await api("/rest/v1/occasions?select=id,title,day,remind_at&couple_id=eq."+mine+"&remind_at=lte."+encodeURIComponent(iso)+"&day=gte."+today+"&order=remind_at.desc&limit=5");
  let seen = []; try { seen = JSON.parse(localStorage.getItem("occSeen")||"[]"); } catch(e){}
  const fresh = rows.find(o => !seen.includes(o.id+"@"+o.remind_at));
  if (!fresh) return;
  seen = rows.map(o => o.id+"@"+o.remind_at).concat(seen).slice(0,50);
  try { localStorage.setItem("occSeen", JSON.stringify(seen)); } catch(e){}
  toast("🗓️ " + fresh.title + " · " + fresh.day, showOccasions);
}
