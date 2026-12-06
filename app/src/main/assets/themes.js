// 0.12: أربعة ستايلات للتطبيق كله. كل ستايل مجموعة متغيرات على عنصر الجذر html[data-theme]
const THEME_CSS = `
html[data-theme]{--main:var(--accent);--soft:var(--soft-bg);background-color:var(--bg)}
:where(html[data-theme]) body{background:var(--page);background-attachment:fixed;color:var(--ink)}
:where(html[data-theme]) *{scrollbar-width:none}

/* ===== الأسس المشتركة: كل شيء يقرأ من المتغيرات ===== */
html[data-theme] header{background:var(--head-bg);color:var(--head-fg);border-radius:var(--head-r);box-shadow:var(--head-sh);border:var(--head-bd);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur)}
html[data-theme] header.talk{background:var(--talk-bg)}
html[data-theme] header button{background:var(--head-btn);color:var(--head-btn-fg);border:var(--head-btn-bd);box-shadow:var(--head-btn-sh);border-radius:16px}
html[data-theme] header.talk button{background:var(--btn-bg);color:var(--btn-fg);border:0;box-shadow:var(--btn-sh)}
:where(html[data-theme]) button{background:var(--btn-bg);color:var(--btn-fg);border-radius:var(--btn-r);box-shadow:var(--btn-sh);border:var(--btn-bd);font-weight:var(--btn-w)}
:where(html[data-theme]) button:active:not(:disabled){transform:translateY(2px)}
html[data-theme] button.alt{background:var(--alt-bg);color:var(--alt-fg);border:var(--alt-bd);box-shadow:var(--alt-sh)}
html[data-theme] button.faded{background:transparent;box-shadow:none;color:var(--faded);border:1px solid var(--faded)}
html[data-theme] button.tile,html[data-theme] button.stat,html[data-theme] button.gift{color:var(--ink)}
html[data-theme] button.tile,html[data-theme] button.stat{background:none;box-shadow:none;border:0}
html[data-theme] button.gift{background:var(--card-bg);box-shadow:var(--card-sh)}
:where(html[data-theme]) input,:where(html[data-theme]) select,:where(html[data-theme]) textarea{background:var(--in-bg);border:var(--in-bd);box-shadow:var(--in-sh);border-radius:var(--in-r);color:var(--ink)}
:where(html[data-theme]) .card,:where(html[data-theme]) .stats div,:where(html[data-theme]) .row,:where(html[data-theme]) .said{background:var(--card-bg);border:var(--card-bd);box-shadow:var(--card-sh);border-radius:var(--card-r);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);color:var(--ink)}
:where(html[data-theme]) .said{border-radius:14px}
html[data-theme] #pop .card{background:var(--pop-bg);-webkit-backdrop-filter:none;backdrop-filter:none}
html[data-theme] .stats div{background:none;border:0;box-shadow:none}
html[data-theme] .msg{background:var(--their-bg);color:var(--their-fg);border:var(--their-bd);box-shadow:var(--their-sh);border-radius:var(--bub-r)}
html[data-theme] .msg.me{background:var(--mine-bg);color:var(--mine-fg);border:var(--mine-bd);box-shadow:var(--mine-sh)}
html[data-theme] .msg.sel{background:#ffe9a0;color:#2a2230;outline:2px solid var(--accent)}
html[data-theme] .time{color:inherit}
html[data-theme] #list{background:transparent}
html[data-theme] footer{background:var(--foot-bg);border-top:var(--foot-bd);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur)}
html[data-theme] #bar,html[data-theme] #quote{background:var(--foot-bg)}
html[data-theme] #typing,html[data-theme] .count,html[data-theme] a.link{color:var(--accent)}
html[data-theme] .stats b,html[data-theme] .huge{color:var(--accent)}
html[data-theme] .huge{background:var(--card-bg);border:var(--card-bd);box-shadow:var(--card-sh)}
html[data-theme] .bar{background:var(--track)}
html[data-theme] .bar i{background:var(--bar-fill)}
html[data-theme] .stat b{color:var(--ink);text-shadow:0 0 4px var(--halo),0 0 4px var(--halo)}
html[data-theme] .die{background:var(--card-bg);box-shadow:var(--card-sh)}
html[data-theme] .die i.on{background:var(--accent)}
html[data-theme] #player{background:var(--foot-bg);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur)}
html[data-theme] button.on{outline-color:var(--accent)}
html[data-theme] button.gift.on{outline-color:var(--accent)}
html[data-theme] .banner{border-color:var(--accent)}
html[data-theme] button.toast{border:2px solid var(--accent);background:var(--card-bg);color:var(--ink)}
html[data-theme] #app button.touch{background:var(--card-bg);border:2px solid var(--accent);box-shadow:var(--card-sh)}

/* أيقونات الأقسام: بلا دوائر، مربع بزوايا ناعمة */
html[data-theme] button.tile .round{width:70px;height:70px;border-radius:var(--tile-r);background:var(--tile-bg);border:var(--tile-bd);box-shadow:var(--tile-sh);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur)}
html[data-theme] .round svg{filter:var(--icon-fx)}

/* القلب والاسم */
html[data-theme] #heart b{color:var(--heart-fg);text-shadow:var(--heart-tx);font-weight:700}
html[data-theme] #heart svg{filter:var(--heart-fx)}

/* تاريخ الارتباط */
html[data-theme] .wreath>div{font-family:sans-serif;color:var(--ring-fg)}
html[data-theme] .wreath b{font-size:26px;font-weight:900}
html[data-theme] .wreath svg{filter:none}
html[data-theme] .wreath.neu>div{position:static;inset:auto;display:block;padding:14px;background:var(--bg);border-radius:32px;box-shadow:9px 9px 18px #c8cbd0,-9px -9px 18px #fff}
html[data-theme] .wreath.neu .well{display:flex;flex-direction:column;align-items:center;padding:20px 10px;border-radius:22px;box-shadow:inset 6px 6px 12px #c8cbd0,inset -6px -6px 12px #fff}
html[data-theme] .wreath.vibrant b{text-shadow:0 2px 0 #fff,0 0 12px #fff}
html[data-theme] .wreath.glass b{text-shadow:0 1px 6px #ffffff99}

/* ===== كلاي: طين ناعم ===== */
html[data-theme=clay]{--accent:#6C63FF;--ink:#1F2937;--bg:#F3F4F6;--soft-bg:#e9e7ff;--faded:#8a93a3;--halo:#fff;--track:#e5e7eb;--bar-fill:linear-gradient(90deg,#6C63FF,#FF6584);--blur:none;
  --page:radial-gradient(#dfe2e8 1.6px,transparent 2.2px) 0 0/22px 22px,#F3F4F6;
  --head-bg:linear-gradient(135deg,#7d75ff,#5a50e8);--head-fg:#fff;--head-sh:0 8px 16px #6c63ff55,inset 0 -4px 8px #0002,inset 0 3px 6px #ffffff55;--head-r:0 0 32px 32px;--head-bd:0;
  --head-btn:#ffffff33;--head-btn-fg:#fff;--head-btn-bd:0;--head-btn-sh:inset 0 -2px 4px #0002;--talk-bg:#fff;
  --btn-bg:linear-gradient(145deg,#7d75ff,#5a50e8);--btn-fg:#fff;--btn-sh:0 5px 9px #D1D5DB,inset 0 2px 3px #ffffff77,inset 0 -4px 6px #0003;--btn-r:22px;--btn-bd:0;--btn-w:600;
  --alt-bg:#fff;--alt-fg:#4f45e0;--alt-bd:0;--alt-sh:0 5px 9px #D1D5DB,inset 0 -4px 6px #0000000f,inset 0 2px 3px #fff;
  --in-bg:#fff;--in-bd:0;--in-sh:inset 0 3px 7px #D1D5DB,inset 0 -2px 4px #fff;--in-r:18px;
  --card-bg:#fff;--card-bd:0;--card-sh:0 5px 9px #D1D5DB,inset 0 -5px 8px #0000000d,inset 0 3px 6px #fff;--card-r:26px;--pop-bg:#fff;
  --mine-bg:linear-gradient(145deg,#7d75ff,#5a50e8);--mine-fg:#fff;--mine-bd:0;--mine-sh:0 4px 7px #6c63ff55,inset 0 -3px 5px #0002,inset 0 2px 3px #ffffff55;
  --their-bg:#fff;--their-fg:#1F2937;--their-bd:0;--their-sh:0 4px 7px #D1D5DB,inset 0 -3px 5px #0000000d;--bub-r:22px;
  --foot-bg:#ffffffd9;--foot-bd:0;
  --tile-bg:#fff;--tile-bd:0;--tile-sh:0 5px 9px #D1D5DB,inset 0 -5px 8px #0000000f,inset 0 3px 5px #fff;--tile-r:26px;--icon-fx:none;
  --heart-fg:#fff;--heart-tx:0 1px 3px #0005;--heart-fx:drop-shadow(0 6px 6px #6c63ff55);--ring-fg:#1F2937}

/* ===== زجاج ===== */
html[data-theme=glass]{--accent:#7c5cf0;--ink:#2b2352;--bg:#c9c6fb;--soft-bg:#ffffff55;--faded:#5d5690;--halo:#ffffffaa;--track:#ffffff66;--bar-fill:linear-gradient(90deg,#a78bfa,#7c5cf0);--blur:blur(14px);
  --page:linear-gradient(165deg,#E0C3FC,#8EC5FC);
  --head-bg:#ffffff40;--head-fg:#2b2352;--head-sh:0 8px 24px #4a3a9a22;--head-r:0 0 26px 26px;--head-bd:1px solid #ffffff99;
  --head-btn:#ffffff55;--head-btn-fg:#2b2352;--head-btn-bd:1px solid #ffffff99;--head-btn-sh:none;--talk-bg:#ffffff45;
  --btn-bg:linear-gradient(135deg,#8f73f5,#6a4fe0);--btn-fg:#fff;--btn-sh:0 6px 16px #6a4fe055;--btn-r:20px;--btn-bd:1px solid #ffffff88;--btn-w:600;
  --alt-bg:#ffffff59;--alt-fg:#4b34b8;--alt-bd:1px solid #ffffffaa;--alt-sh:0 4px 12px #4a3a9a1f;
  --in-bg:#ffffff66;--in-bd:1px solid #ffffffbb;--in-sh:inset 0 1px 3px #4a3a9a1a;--in-r:18px;
  --card-bg:#ffffff4d;--card-bd:1px solid #ffffffaa;--card-sh:0 8px 24px #4a3a9a24;--card-r:26px;--pop-bg:#f4efff;
  --mine-bg:#7c5cf08c;--mine-fg:#fff;--mine-bd:1px solid #ffffffaa;--mine-sh:0 4px 14px #4a3a9a2e;
  --their-bg:#ffffff59;--their-fg:#2b2352;--their-bd:1px solid #ffffffbb;--their-sh:0 4px 14px #4a3a9a1f;--bub-r:20px;
  --foot-bg:#ffffff4d;--foot-bd:1px solid #ffffff88;
  --tile-bg:#ffffff40;--tile-bd:1px solid #ffffffbb;--tile-sh:0 8px 20px #4a3a9a2b,inset 0 1px 0 #ffffffcc;--tile-r:26px;--icon-fx:none;
  --heart-fg:#fff;--heart-tx:0 1px 4px #4a3a9a99;--heart-fx:drop-shadow(0 6px 10px #4a3a9a55);--ring-fg:#2b2352}

/* ===== بارز وهادئ (نيومورفيك) ===== */
html[data-theme=neu]{--accent:#3f7fd1;--ink:#2f3a4d;--bg:#E6E9EF;--soft-bg:#dde1e9;--faded:#8a93a3;--halo:#E6E9EF;--track:#E6E9EF;--bar-fill:linear-gradient(90deg,#4A90E2,#50E3C2);--blur:none;
  --page:#E6E9EF;
  --head-bg:#E6E9EF;--head-fg:#2f3a4d;--head-sh:8px 8px 16px #c8cbd0,-6px -6px 14px #fff;--head-r:0 0 30px 30px;--head-bd:0;
  --head-btn:#E6E9EF;--head-btn-fg:#3f7fd1;--head-btn-bd:0;--head-btn-sh:4px 4px 8px #c8cbd0,-4px -4px 8px #fff;--talk-bg:#E6E9EF;
  --btn-bg:#E6E9EF;--btn-fg:#3f7fd1;--btn-sh:6px 6px 12px #c8cbd0,-6px -6px 12px #fff;--btn-r:20px;--btn-bd:0;--btn-w:700;
  --alt-bg:#E6E9EF;--alt-fg:#5b6b85;--alt-bd:0;--alt-sh:4px 4px 8px #c8cbd0,-4px -4px 8px #fff;
  --in-bg:#E6E9EF;--in-bd:0;--in-sh:inset 4px 4px 8px #c8cbd0,inset -4px -4px 8px #fff;--in-r:18px;
  --card-bg:#E6E9EF;--card-bd:0;--card-sh:8px 8px 16px #c8cbd0,-8px -8px 16px #fff;--card-r:28px;--pop-bg:#E6E9EF;
  --mine-bg:#E6E9EF;--mine-fg:#2f6fc0;--mine-bd:0;--mine-sh:5px 5px 10px #c8cbd0,-5px -5px 10px #fff;
  --their-bg:#E6E9EF;--their-fg:#2f3a4d;--their-bd:0;--their-sh:inset 4px 4px 8px #c8cbd0,inset -4px -4px 8px #fff;--bub-r:22px;
  --foot-bg:#E6E9EF;--foot-bd:0;
  --tile-bg:#E6E9EF;--tile-bd:0;--tile-sh:7px 7px 14px #c8cbd0,-7px -7px 14px #fff;--tile-r:28px;--icon-fx:drop-shadow(1px 2px 1px #0002);
  --heart-fg:#fff;--heart-tx:0 1px 3px #1f4f9a88;--heart-fx:drop-shadow(5px 6px 6px #c8cbd0) drop-shadow(-4px -4px 5px #fff);--ring-fg:#2f3a4d}
html[data-theme=neu] button.on,html[data-theme=neu] .kinds button.on{outline:0;box-shadow:inset 4px 4px 8px #c8cbd0,inset -4px -4px 8px #fff;color:#2f6fc0}
html[data-theme=neu] header{margin-bottom:6px}

/* ===== حيوية (ثلاثي الأبعاد كرتوني) ===== */
html[data-theme=vibrant]{--accent:#e8303f;--ink:#2d3436;--bg:#ffffff;--soft-bg:#ffe9eb;--faded:#8a8f94;--halo:#fff;--track:#f1f2f6;--bar-fill:linear-gradient(90deg,#FF4757,#2ED573);--blur:none;
  --page:radial-gradient(circle at 0 0,#ff475736 0 90px,transparent 92px),radial-gradient(circle at 100% 22%,#2ed57333 0 70px,transparent 72px),radial-gradient(circle at 0 78%,#2ed57330 0 90px,transparent 92px),radial-gradient(circle at 100% 100%,#ff47572e 0 110px,transparent 112px),#fff;
  --head-bg:linear-gradient(135deg,#FF4757,#ff7a5c);--head-fg:#fff;--head-sh:0 7px 0 #c2303d33,0 10px 18px #ff475755;--head-r:0 0 28px 28px;--head-bd:0;
  --head-btn:#ffffff40;--head-btn-fg:#fff;--head-btn-bd:0;--head-btn-sh:0 2px 0 #0002;--talk-bg:#fff;
  --btn-bg:linear-gradient(135deg,#FF4757,#ff6b81);--btn-fg:#fff;--btn-sh:0 5px 0 #b3202d,0 9px 14px #00000026;--btn-r:16px;--btn-bd:0;--btn-w:700;
  --alt-bg:#fff;--alt-fg:#e8303f;--alt-bd:2px solid #FF4757;--alt-sh:0 4px 0 #ffb3ba;
  --in-bg:#fff;--in-bd:2px solid #ffd0d5;--in-sh:none;--in-r:16px;
  --card-bg:#fff;--card-bd:2px solid #f1f2f6;--card-sh:0 8px 16px #00000026;--card-r:22px;--pop-bg:#fff;
  --mine-bg:linear-gradient(135deg,#FF4757,#ff7a5c);--mine-fg:#fff;--mine-bd:0;--mine-sh:0 4px 0 #b3202d;
  --their-bg:#f1f2f6;--their-fg:#2d3436;--their-bd:0;--their-sh:0 4px 0 #d8dce1;--bub-r:18px;
  --foot-bg:#fff;--foot-bd:2px solid #f1f2f6;
  --tile-bg:linear-gradient(135deg,#FF4757,#ff8a5c);--tile-bd:0;--tile-sh:0 6px 0 #00000026,0 10px 14px #00000026,inset 0 3px 3px #ffffff66;--tile-r:18px;--icon-fx:drop-shadow(0 2px 1px #0003);
  --heart-fg:#fff;--heart-tx:0 2px 0 #b3202d;--heart-fx:drop-shadow(0 7px 0 #b3202d55);--ring-fg:#2d3436}
html[data-theme=vibrant] .grid button:nth-child(4n+2) .round{background:linear-gradient(135deg,#2ED573,#17b890)}
html[data-theme=vibrant] .grid button:nth-child(4n+3) .round{background:linear-gradient(135deg,#4facfe,#7b61ff)}
html[data-theme=vibrant] .grid button:nth-child(4n) .round{background:linear-gradient(135deg,#ffd93d,#ff9f43)}
`;
document.head.append(Object.assign(document.createElement("style"), {id:"theme-css", textContent:THEME_CSS}));

// تلوين الرسوم المخزّنة بألوان النبيتي القديمة حسب الستايل الحالي
function tint(markup, kind = "icons"){
  const map = (STYLES[styleName()] || {})[kind];
  return map ? Object.entries(map).reduce((text, [from, to]) => text.split(from).join(to), markup) : markup;
}
