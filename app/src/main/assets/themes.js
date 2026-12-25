// 0.13: ستايل لكل شخص (طين / زجاج / بارز / حيوية) × درجة لون (وردي / أزرق / كلاسيك)
// تطبيق مبكر قبل ظهور أي شيء، حتى لا تظهر خلفية قديمة لحظة الفتح
try {
  const saved = JSON.parse(localStorage.getItem("look") || "{}");
  document.documentElement.dataset.theme = (["classic","cute","romantic","fantasy"].includes(saved.style) ? saved.style : "vibrant");
  document.documentElement.dataset.tone = saved.tone || "classic";
} catch(e){ document.documentElement.dataset.theme = "vibrant"; document.documentElement.dataset.tone = "classic"; }

const COMMON_CSS = `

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
html[data-theme] .round svg{filter:var(--fx);overflow:visible}
html[data-theme] button.tile .round{position:relative}

/* القلب والاسم */
html[data-theme] #heart b{color:var(--heart-fg);text-shadow:var(--heart-tx);font-weight:700}
html[data-theme] #heart svg{filter:var(--heart-fx)}

/* تاريخ الارتباط */
html[data-theme] .wreath>div{font-family:sans-serif;color:var(--ring-fg)}
html[data-theme] .wreath b{font-size:26px;font-weight:900}
html[data-theme] .wreath svg{filter:none}
html[data-theme] .wreath.neu>div{position:static;inset:auto;display:block;padding:14px;background:var(--bg);border-radius:32px;box-shadow:9px 9px 18px var(--neu-d),-9px -9px 18px #fff}
html[data-theme] .wreath.neu .well{display:flex;flex-direction:column;align-items:center;padding:20px 10px;border-radius:22px;box-shadow:inset 6px 6px 12px var(--neu-d),inset -6px -6px 12px #fff}
html[data-theme] .wreath.vibrant b{text-shadow:0 2px 0 #fff,0 0 12px #fff}
html[data-theme] .wreath.glass b{text-shadow:0 1px 6px #ffffff99}


/* ===== أيقونات الأقسام: لكل ستايل معالجة خاصة ===== */
html[data-theme=clay] button.tile .round{background:var(--tile-bg);box-shadow:var(--tile-sh)}
html[data-theme=glass] button.tile .round{overflow:hidden}
html[data-theme=glass] button.tile .round::after{content:"";position:absolute;inset:0 0 50% 0;border-radius:26px 26px 60% 60%/26px 26px 30% 30%;background:linear-gradient(#ffffff88,#ffffff08)}
html[data-theme=vibrant] .round svg{transform:scale(.86)}
html[data-theme=vibrant] button.tile .round::after{content:"✦";position:absolute;top:3px;inset-inline-end:7px;font-size:11px;color:#fff;text-shadow:0 0 4px #fff}
html[data-theme=vibrant] .grid button:nth-child(4n+1) .round{background:var(--t1)}
html[data-theme=vibrant] .grid button:nth-child(4n+2) .round{background:var(--t2)}
html[data-theme=vibrant] .grid button:nth-child(4n+3) .round{background:var(--t3)}
html[data-theme=vibrant] .grid button:nth-child(4n) .round{background:var(--t4)}
html[data-theme=neu] button.tile .round::after{content:"";position:absolute;inset:3px 3px 55% 3px;border-radius:24px 24px 50% 50%/24px 24px 20% 20%;background:linear-gradient(#ffffff77,#ffffff00)}
html[data-theme=neu] button.on,html[data-theme=neu] .kinds button.on{outline:0;box-shadow:inset 4px 4px 8px var(--neu-d),inset -4px -4px 8px #fff;color:var(--accent)}
html[data-theme=neu] header{margin-bottom:6px}
`;

// ===== كتل الألوان: القيم الأصلية (كلاسيك) لكل ستايل، والدرجات تُشتق منها باستبدال الألوان =====
const BLOCKS = {
clay:`html[data-theme=clay]{--accent:#6C63FF;--ink:#1F2937;--bg:#F3F4F6;--soft-bg:#e9e7ff;--faded:#8a93a3;--halo:#fff;--track:#e5e7eb;--bar-fill:linear-gradient(90deg,#6C63FF,#FF6584);--blur:none;--neu-d:#D1D5DB;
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
  --tile-bg:radial-gradient(circle at 50% 28%,#ffffff 0,#f4f5f8 58%,#e3e6ee 100%);--tile-bd:0;--tile-sh:0 6px 10px #D1D5DB,inset 0 0 0 4px #f8f9fb,inset 0 0 0 6px #e1e4ec,inset 0 -7px 10px #0000000d;--tile-r:27px;
  --fx:url(#f-inflate);
  --m0:#6C63FF;--m1:#FF6584;--m2:#14b8a6;--i2:#5a50e8;--i3:#ff8aa1;--i4:#4a41c9;--i5:#ffffff;
  --s1:#5a50e8;--s2:#6C63FF;--s3:#FF6584;--s4:#4a41c9;--s5:#eceaff;
  --h1:#8f88ff;--h2:#5a50e8;--h3:#ffffff;--r1:#6C63FF;--r2:#FF6584;
  --heart-fg:#fff;--heart-tx:0 1px 3px #0005;--heart-fx:drop-shadow(0 6px 6px #6c63ff55);--ring-fg:#1F2937}`,
glass:`html[data-theme=glass]{--accent:#7c5cf0;--ink:#2b2352;--bg:#c9c6fb;--soft-bg:#ffffff55;--faded:#5d5690;--halo:#ffffffaa;--track:#ffffff66;--bar-fill:linear-gradient(90deg,#a78bfa,#7c5cf0);--blur:blur(14px);--neu-d:#9b94d8;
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
  --tile-bg:radial-gradient(ellipse at 22% 78%,#06b6d4cc 0 22%,transparent 52%),radial-gradient(ellipse at 82% 24%,#7c3aedcc 0 24%,transparent 56%),conic-gradient(from 200deg at 55% 55%,#0f9fb8,#1d4ed8,#5b3fd6,#0891b2,#0f9fb8);--tile-bd:1px solid #ffffffaa;--tile-sh:0 8px 18px #1d4ed844,inset 0 -6px 10px #0000002e,inset 0 2px 3px #ffffffaa;--tile-r:26px;
  --fx:url(#f-inflate);
  --m0:#ffffff;--m1:#e8f4ff;--m2:#fff0fb;--i2:#dbeafe;--i3:#f0abfc;--i4:#ffffff;--i5:#4338ca;
  --s1:#6d4fd6;--s2:#7c5cf0;--s3:#a78bfa;--s4:#5b3fc4;--s5:#ffffff;
  --h1:#c4b5fd;--h2:#7c5cf0;--h3:#ffffff;--r1:#a78bfa;--r2:#8EC5FC;
  --heart-fg:#fff;--heart-tx:0 1px 4px #4a3a9a99;--heart-fx:drop-shadow(0 6px 10px #4a3a9a55);--ring-fg:#2b2352}`,
neu:`html[data-theme=neu]{--accent:#3f7fd1;--ink:#2f3a4d;--bg:#E6E9EF;--soft-bg:#dde1e9;--faded:#8a93a3;--halo:#E6E9EF;--track:#E6E9EF;--bar-fill:linear-gradient(90deg,#4A90E2,#50E3C2);--blur:none;--neu-d:#c8cbd0;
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
  --tile-bg:linear-gradient(170deg,#cfe3fa,#8fbaf0 60%,#78a9e8);--tile-bd:0;--tile-sh:7px 7px 14px #c8cbd0,-7px -7px 14px #fff,inset 0 -5px 8px #2f6fc033;--tile-r:28px;
  --fx:drop-shadow(0 2px 2px #1f4f9a66);
  --m0:#ffffff;--m1:#ffffff;--m2:#ffffff;--i2:#eaf3ff;--i3:#c9f5ea;--i4:#ffffff;--i5:#4A90E2;
  --s1:#3f7fd1;--s2:#4A90E2;--s3:#2fc9a8;--s4:#2f6fc0;--s5:#ffffff;
  --h1:#6aa8ee;--h2:#3f7fd1;--h3:#E6E9EF;--r1:#4A90E2;--r2:#50E3C2;
  --heart-fg:#fff;--heart-tx:0 1px 3px #1f4f9a88;--heart-fx:drop-shadow(5px 6px 6px #c8cbd0) drop-shadow(-4px -4px 5px #fff);--ring-fg:#2f3a4d}`,
vibrant:`html[data-theme=vibrant]{--accent:#e8303f;--ink:#2d3436;--bg:#ffffff;--soft-bg:#ffe9eb;--faded:#8a8f94;--halo:#fff;--track:#f1f2f6;--bar-fill:linear-gradient(90deg,#FF4757,#2ED573);--blur:none;--neu-d:#ffb3ba;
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
  --t1:linear-gradient(145deg,#ffe3e8,#ffb8c6);--t2:linear-gradient(145deg,#d9fbe8,#9fe8c0);--t3:linear-gradient(145deg,#dcecff,#a9cbff);--t4:linear-gradient(145deg,#fff3c9,#ffd98a);
  --tile-bg:var(--t1);--tile-bd:2px solid #ffffff;--tile-sh:0 6px 0 #00000022,0 10px 14px #0000001f,inset 0 3px 3px #ffffffaa;--tile-r:20px;
  --fx:url(#f-sticker);
  --m0:#ff4757;--m1:#17b890;--m2:#4a7bff;--i2:#ff7a8a;--i3:#ffd23f;--i4:#b3202d;--i5:#ffffff;
  --s1:#e8303f;--s2:#e8303f;--s3:#1fb862;--s4:#b3202d;--s5:#fff1f2;
  --h1:#ff6b81;--h2:#e8203a;--h3:#ffffff;--r1:#FF4757;--r2:#2ED573;
  --heart-fg:#fff;--heart-tx:0 2px 0 #b3202d;--heart-fx:drop-shadow(0 7px 0 #b3202d55);--ring-fg:#2d3436}`
};

// الدرجات: كل ستايل يُستبدل فيه لونه الأساسي بدرجة وردية أو زرقاء
const TONE_MAPS = {
clay:{
  pink:{"#6C63FF":"#E8559A","#7d75ff":"#f27db5","#5a50e8":"#d63384","#4f45e0":"#c2257a","#e9e7ff":"#fde7f1","#FF6584":"#ff9a8b","#4a41c9":"#b0206b","#eceaff":"#ffeaf3","#8f88ff":"#f5a3ca","#14b8a6":"#c86dd7","#ff8aa1":"#ffa9c4","#F3F4F6":"#FDF2F7","#dfe2e8":"#f4d3e3","#D1D5DB":"#e6c3d3","#e5e7eb":"#f6dce9","#f4f5f8":"#fff3f8","#e3e6ee":"#f6d6e5","#f8f9fb":"#fffafc","#e1e4ec":"#f2cddf","#1F2937":"#3a1f2e"},
  blue:{"#6C63FF":"#2F80ED","#7d75ff":"#4a9bf5","#5a50e8":"#1f6fdb","#4f45e0":"#1a5fc4","#e9e7ff":"#e3f0ff","#FF6584":"#38c6e8","#4a41c9":"#1553a8","#eceaff":"#eaf3ff","#8f88ff":"#7db6f7","#14b8a6":"#5e7ce2","#ff8aa1":"#7fd6f0","#F3F4F6":"#F0F6FF","#dfe2e8":"#d3e3f8","#D1D5DB":"#bfd2ea","#e5e7eb":"#dbe8f8","#f4f5f8":"#f3f8ff","#e3e6ee":"#d4e4f8","#f8f9fb":"#fafcff","#e1e4ec":"#c9dcf3","#1F2937":"#13263f"}},
glass:{
  pink:{"#E0C3FC":"#FFD3E8","#8EC5FC":"#F7A8D0","#7c5cf0":"#d6407f","#8f73f5":"#e8669f","#6a4fe0":"#c42b6e","#4b34b8":"#a81f5a","#2b2352":"#4a1a36","#a78bfa":"#f472b6","#c9c6fb":"#f9c4dd","#5d5690":"#8a3a64","#4a3a9a":"#9a2f66","#9b94d8":"#d89ab8","#f4efff":"#fff0f7","#06b6d4":"#fb7185","#7c3aed":"#c026d3","#0f9fb8":"#ec4899","#1d4ed8":"#be185d","#5b3fd6":"#a21caf","#0891b2":"#f43f5e","#dbeafe":"#ffe4f1","#f0abfc":"#ffd6a5","#4338ca":"#be185d","#6d4fd6":"#c42b6e","#5b3fc4":"#a81f5a","#c4b5fd":"#f9a8d4","#e8f4ff":"#fff0f7","#fff0fb":"#ffe9f5"},
  blue:{"#E0C3FC":"#BFE0FF","#8EC5FC":"#8FA8FF","#7c5cf0":"#2f7be0","#8f73f5":"#4f95ec","#6a4fe0":"#1d62c8","#4b34b8":"#144a9e","#2b2352":"#12304f","#a78bfa":"#60a5fa","#c9c6fb":"#b9d6fb","#5d5690":"#3a5a8a","#4a3a9a":"#1d4a9a","#9b94d8":"#8fb0e0","#f4efff":"#eef5ff","#06b6d4":"#22d3ee","#7c3aed":"#4f46e5","#0f9fb8":"#0ea5e9","#1d4ed8":"#1e40af","#5b3fd6":"#3b82f6","#0891b2":"#06b6d4","#dbeafe":"#e0f2fe","#f0abfc":"#a5f3fc","#4338ca":"#1e40af","#6d4fd6":"#1d62c8","#5b3fc4":"#144a9e","#c4b5fd":"#93c5fd"}},
neu:{
  pink:{"#4A90E2":"#e0709f","#3f7fd1":"#cf5b8d","#2f6fc0":"#b84677","#50E3C2":"#ffb199","#E6E9EF":"#F2E7EB","#c8cbd0":"#d9c6cd","#2f3a4d":"#4a3a44","#5b6b85":"#85606f","#cfe3fa":"#fbdde6","#8fbaf0":"#f2a9c4","#78a9e8":"#e88fb2","#2f6fc033":"#b8467733","#eaf3ff":"#fff0f5","#c9f5ea":"#ffe3d5","#2fc9a8":"#ff9a7a","#6aa8ee":"#f08db4","#1f4f9a":"#8a2f5a","#8a93a3":"#a08a94","#dde1e9":"#eadde2"},
  blue:{}},
vibrant:{
  pink:{"#FF4757":"#FF4F9A","#ff6b81":"#ff7eb6","#ff7a5c":"#ffa0c8","#b3202d":"#b01660","#e8303f":"#d4287f","#c2303d":"#b01660","#ffb3ba":"#ffc2dd","#ffd0d5":"#ffd1e5","#ffe9eb":"#ffe9f3","#e8203a":"#c81f78","#ff4757":"#ff4f9a","#ff7a8a":"#ff8fbb","#ffd23f":"#ffc2dd","#17b890":"#b86bff","#4a7bff":"#7a8bff","#ffe3e8":"#ffe0ee","#ffb8c6":"#ffb3d4","#d9fbe8":"#f1dcff","#9fe8c0":"#d9b3ff","#dcecff":"#e0e4ff","#a9cbff":"#b5bdff","#fff3c9":"#fff0c9","#ffd98a":"#ffc9a0","#2ED573":"#B86BFF","#1fb862":"#9a4de0","#fff1f2":"#fff0f7"},
  blue:{"#FF4757":"#2F80ED","#ff6b81":"#5aa2f7","#ff7a5c":"#56b4ff","#b3202d":"#1b4fa8","#e8303f":"#1f6fdb","#c2303d":"#1b4fa8","#ffb3ba":"#b7d4fb","#ffd0d5":"#cfe1fb","#ffe9eb":"#e4f0ff","#e8203a":"#1553a8","#ff4757":"#2f80ed","#ff7a8a":"#6fa8f5","#ffd23f":"#ffd23f","#17b890":"#17b8c8","#4a7bff":"#4a7bff","#ffe3e8":"#dcecff","#ffb8c6":"#a9cbff","#fff1f2":"#eaf3ff"}}
};
TONE_MAPS.neu.blue = {};
// درجات Duvy+: تُولَّد من خريطة الوردي بتدوير درجة اللون (ليل بنفسجي، غروب برتقالي، نعناع أخضر)
function shiftHex(hex, deg){
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex); if (!m) return hex;
  const n = parseInt(m[1],16), r=(n>>16&255)/255, g=(n>>8&255)/255, b=(n&255)/255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b), d=mx-mn, l=(mx+mn)/2;
  if (!d) return hex;
  const sat = d/(1-Math.abs(2*l-1));
  let h = mx===r ? ((g-b)/d)%6 : mx===g ? (b-r)/d+2 : (r-g)/d+4; h = ((h*60+deg)%360+360)%360;
  const c=(1-Math.abs(2*l-1))*sat, x=c*(1-Math.abs((h/60)%2-1)), mm=l-c/2;
  const [R,G,B] = h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  const out = [R,G,B].map(v=>Math.round((v+mm)*255).toString(16).padStart(2,"0")).join("");
  return "#"+out+(m[2]||"");
}
const EXTRA_TONES = {night:-60, sunset:55, mint:150};
for (const style of ["clay","glass","neu","vibrant"]){
  const pink = TONE_MAPS[style].pink || {};
  for (const [tone, deg] of Object.entries(EXTRA_TONES))
    TONE_MAPS[style][tone] = Object.fromEntries(Object.entries(pink).map(([k,v])=>[k, shiftHex(v,deg)]));
}
TONE_MAPS.clay.classic = TONE_MAPS.glass.classic = TONE_MAPS.neu.classic = TONE_MAPS.vibrant.classic = {};

function themeCss(name, tone){
  let block = BLOCKS[name];
  const map = (TONE_MAPS[name] || {})[tone] || {};
  Object.entries(map).forEach(([from, to]) => { block = block.replace(new RegExp(from, "gi"), to); });
  return block;
}
function paintTheme(){
  const h = document.documentElement, name = h.dataset.theme, tone = h.dataset.tone;
  let tag = document.getElementById("theme-vars");
  if (!tag){ tag = document.createElement("style"); tag.id = "theme-vars"; document.head.append(tag); }
  tag.textContent = themeCss(name, tone);
}

// فلاتر الإضاءة: تنفخ الشكل وتعطيه لمعة، أو تحيطه بحدّ أبيض كالملصق
function installFilters(){
  if (document.getElementById("fx-defs")) return;
  const box = document.createElement("div");
  box.id = "fx-defs"; box.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  box.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs>
    <filter id="f-inflate" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="3.2" diffuseConstant="1.15" lighting-color="#ffffff" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting>
      <feComposite in="d" in2="SourceAlpha" operator="in" result="d2"/>
      <feBlend in="SourceGraphic" in2="d2" mode="multiply" result="m"/>
      <feSpecularLighting in="b" surfaceScale="4.5" specularConstant="1.2" specularExponent="26" lighting-color="#ffffff" result="s"><fePointLight x="10" y="-6" z="30"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="s2" in2="m" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="r"/>
      <feComposite in="r" in2="SourceAlpha" operator="in"/>
    </filter>
    <filter id="f-sticker" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/>
      <feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/>
      <feGaussianBlur in="d" stdDeviation="1.4" result="sh"/><feOffset in="sh" dy="1.8" result="sh2"/>
      <feFlood flood-color="#000000" flood-opacity=".28"/><feComposite in2="sh2" operator="in" result="shadow"/>
      <feMerge><feMergeNode in="shadow"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter></defs></svg>`;
  document.body.append(box);
}
// تُحقن بعد أنماط الصفحة نفسها، حتى تتغلب عليها عند تساوي الأولوية
document.addEventListener("DOMContentLoaded", ()=>{
  document.head.append(Object.assign(document.createElement("style"), {id:"theme-css", textContent:COMMON_CSS}));
  installFilters(); paintTheme();
});

// ألوان الرسوم المخزّنة بنبيتي قديم تتحول لمتغيرات الستايل الحالي
const ICON_VARS = {"#7a0e2e":null, "#a3173f":"var(--i2)", "#b8264f":"var(--i3)", "#5c0620":"var(--i4)", "#fff1c1":"var(--i5)"};
const SHAPE_VARS = {"#7a0e2e":"var(--s1)", "#a3173f":"var(--s2)", "#b8264f":"var(--s3)", "#5c0620":"var(--s4)", "#fff1c1":"var(--s5)"};
function tint(markup, kind = "icons", index = 0){
  const vars = kind==="art" ? SHAPE_VARS : {...ICON_VARS, "#7a0e2e":"var(--m"+(index%3)+")"};
  return Object.entries(vars).reduce((text, [from, to]) => text.split(from).join(to), markup);
}
