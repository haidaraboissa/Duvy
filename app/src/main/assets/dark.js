/* Free dark mode: overrides theme variables for every style. */
Object.assign(T.ar, {"dk_t": "الوضع الليلي", "dk_off": "فاتح", "dk_on": "ليلي", "dk_auto": "حسب الهاتف"});
Object.assign(T.en, {"dk_t": "Dark mode", "dk_off": "Light", "dk_on": "Dark", "dk_auto": "Follow phone"});
if (T.de) Object.assign(T.de, {"dk_t": "Dunkelmodus", "dk_off": "Hell", "dk_on": "Dunkel", "dk_auto": "Wie das Handy"});
if (T.es) Object.assign(T.es, {"dk_t": "Modo oscuro", "dk_off": "Claro", "dk_on": "Oscuro", "dk_auto": "Según el teléfono"});
if (T.fr) Object.assign(T.fr, {"dk_t": "Mode sombre", "dk_off": "Clair", "dk_on": "Sombre", "dk_auto": "Selon le téléphone"});
if (T.pt) Object.assign(T.pt, {"dk_t": "Modo escuro", "dk_off": "Claro", "dk_on": "Escuro", "dk_auto": "Seguir o celular"});
if (T.ru) Object.assign(T.ru, {"dk_t": "Тёмная тема", "dk_off": "Светлая", "dk_on": "Тёмная", "dk_auto": "Как в телефоне"});
if (T.tr) Object.assign(T.tr, {"dk_t": "Karanlık mod", "dk_off": "Açık", "dk_on": "Koyu", "dk_auto": "Telefona uy"});
if (T.id) Object.assign(T.id, {"dk_t": "Mode gelap", "dk_off": "Terang", "dk_on": "Gelap", "dk_auto": "Ikuti ponsel"});
if (T.hi) Object.assign(T.hi, {"dk_t": "डार्क मोड", "dk_off": "हल्का", "dk_on": "गहरा", "dk_auto": "फ़ोन के अनुसार"});
if (T.ja) Object.assign(T.ja, {"dk_t": "ダークモード", "dk_off": "ライト", "dk_on": "ダーク", "dk_auto": "端末に合わせる"});
if (T.ko) Object.assign(T.ko, {"dk_t": "다크 모드", "dk_off": "라이트", "dk_on": "다크", "dk_auto": "휴대폰 설정 따르기"});
if (T.zh) Object.assign(T.zh, {"dk_t": "深色模式", "dk_off": "浅色", "dk_on": "深色", "dk_auto": "跟随手机"});
if (T.fa) Object.assign(T.fa, {"dk_t": "حالت تاریک", "dk_off": "روشن", "dk_on": "تاریک", "dk_auto": "مطابق گوشی"});

const DARK_CSS = `html[data-dark]{color-scheme:dark}
html[data-dark][data-theme]{--ink:#ece8f6;--bg:#15121f;--soft-bg:#2a2540;--faded:#a59fc0;--halo:#15121f;--track:#2e2942;
--page:#15121f;--head-bg:#221d33;--head-fg:#f2eefc;--head-sh:0 6px 16px #0008;--head-bd:0;--head-btn:#ffffff1f;--head-btn-fg:#f2eefc;--head-btn-sh:none;--talk-bg:#221d33;
--alt-bg:#2a2540;--alt-fg:#d9d0ff;--alt-bd:0;--alt-sh:0 3px 8px #0006;--btn-sh:0 4px 10px #0007;
--in-bg:#2a2540;--in-bd:1px solid #ffffff1a;--in-sh:none;
--card-bg:#221d33;--card-bd:1px solid #ffffff14;--card-sh:0 4px 12px #0006;--pop-bg:#221d33;
--their-bg:#2a2540;--their-fg:#ece8f6;--their-bd:0;--their-sh:0 3px 8px #0006;
--foot-bg:#1b1729f2;--foot-bd:1px solid #ffffff14;--tile-bg:#2a2540;--tile-bd:1px solid #ffffff14;--tile-sh:0 4px 10px #0007;--neu-d:#0a0814;--ring-fg:#ece8f6}
html[data-dark] body{background:#15121f;color:#ece8f6}
html[data-dark] .wreath.neu>div{background:#221d33;box-shadow:9px 9px 18px #0a0814,-9px -9px 18px #2a2540}
html[data-dark] .wreath.neu .well{box-shadow:inset 6px 6px 12px #0a0814,inset -6px -6px 12px #2a2540}
html[data-dark] .wreath.vibrant b,html[data-dark] .wreath.glass b{text-shadow:none}
html[data-dark] .msg.sel{background:#4a3f12;color:#fff}
html[data-dark] .card,html[data-dark] .row,html[data-dark] .said,html[data-dark] #pop .card{color:#ece8f6}
html[data-dark] input,html[data-dark] select,html[data-dark] textarea{color:#ece8f6}
html[data-dark] input::placeholder,html[data-dark] textarea::placeholder{color:#8f89aa}
html[data-dark] .rx button{background:#ffffff22}`;
const darkWanted = () => { if (document.documentElement.dataset.theme && document.documentElement.dataset.theme !== "vibrant") return false; let v = ""; try { v = localStorage.getItem("dark") || ""; } catch(e){} return v === "1" || (v === "auto" && matchMedia("(prefers-color-scheme: dark)").matches); };
function applyDark(){
  const on = darkWanted(), h = document.documentElement;
  on ? h.setAttribute("data-dark","") : h.removeAttribute("data-dark");
  let tag = document.getElementById("dark-vars");
  if (!tag){ tag = document.createElement("style"); tag.id = "dark-vars"; document.head.append(tag); }
  tag.textContent = DARK_CSS;
  try { nat({cmd:"bars", dark:on}); } catch(e){}
}
applyDark();
try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyDark); } catch(e){}
{
  const lc = window.langCard;
  window.langCard = function(){
    const wrap = el("div"), box = el("div","card"), sel = el("select");
    for (const [v,k] of [["","dk_off"],["1","dk_on"],["auto","dk_auto"]]){ const o = el("option","",t(k)); o.value = v; sel.append(o); }
    let cur = ""; try { cur = localStorage.getItem("dark") || ""; } catch(e){}
    sel.value = cur;
    sel.onchange = () => { try { sel.value ? localStorage.setItem("dark", sel.value) : localStorage.removeItem("dark"); } catch(e){} applyDark(); };
    box.append(el("b","",t("dk_t")), sel);
    wrap.append(lc ? lc() : el("span"), box);
    return wrap;
  };
}
