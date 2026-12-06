// 0.15: رسومات البيت والغرفة (SVG مرسوم بالكود، بلا صور خارجية)
const RW = 3200, RH = 1000;
const seeded = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function grain(w, h, n, dark, op){
  let p = "";
  for (let i = 0; i < n; i++){
    const x = seeded() * w, y = seeded() * h, l = h * (.15 + seeded() * .5);
    p += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(seeded()*8-4).toFixed(1)} ${(l/2).toFixed(1)} ${(seeded()*6-3).toFixed(1)} ${l.toFixed(1)}" stroke="${dark}" stroke-opacity="${(op*(.4+seeded())).toFixed(2)}" stroke-width="${(.6+seeded()*1.5).toFixed(1)}" fill="none"/>`;
  }
  return p;
}
const wd = (x, y, w, h, f = "url(#wd1)", r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const lightEdge = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="3" fill="#fff" opacity=".18"/><rect x="${x}" y="${y+h-4}" width="${w}" height="4" fill="#000" opacity=".22"/>`;
function rose(cx, cy, r, a = "#d9476b", b = "#a82a4c", c = "#f08aa3"){
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${b}"/><circle cx="${cx}" cy="${cy}" r="${r*.78}" fill="${a}"/><circle cx="${cx-r*.1}" cy="${cy-r*.1}" r="${r*.52}" fill="${c}" opacity=".85"/>
<circle cx="${cx+r*.12}" cy="${cy+r*.1}" r="${r*.34}" fill="none" stroke="${b}" stroke-width="${Math.max(.7, r*.1)}" opacity=".7"/>
    <circle cx="${cx}" cy="${cy}" r="${r*.16}" fill="${b}"/></g>`;
}
const rleaf = (x, y, rot, s = 1) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0q9-9 22 0q-9 9-22 0z" fill="#587a3a"/><path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M2 0h16" stroke="#3d5a27" stroke-width="1"/>`;

// ===== المدخل: بيت خشبي مليان ورود، 400×800 =====
function doorSvg(){
  let planks = "";
  for (let y = 112; y < 700; y += 38) planks += `<rect x="0" y="${y}" width="400" height="37" fill="${["#b9803f","#c48a46","#b27738","#be8442"][(y/38|0)%4]}"/><rect x="0" y="${y+36}" width="400" height="2" fill="#3a1d08" opacity=".45"/>`;
  let roofs = "";
  for (let y = 0; y < 100; y += 20) for (let x = (y/20%2)*-20; x < 420; x += 40) roofs += `<rect x="${x}" y="${y}" width="39" height="19" rx="4" fill="${["#5a3a24","#4b2f1c","#684329"][((x+y)/20|0)%3]}"/>`;
  let wreath = "";
  const n = 22;
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, x = 200 + Math.cos(a) * 64, y = 440 + Math.sin(a) * 64;
    wreath += rleaf(x - 8, y, a * 57 + 90, 1.1);
    wreath += rose(x, y, 8 + (i % 3) * 2, ["#e45b7c","#f4a6b6","#fff0e0"][i % 3], ["#a82a4c","#c9577a","#e0b88f"][i % 3], ["#f6a3b6","#fff","#fff7ea"][i % 3]);
  }
  let vine = `<path d="M338 170q28 120 -6 250t10 280" stroke="#4a6b30" stroke-width="6" fill="none"/>`;
  for (let i = 0; i < 14; i++){ const y = 200 + i * 36, x = 338 + Math.sin(i) * 14; vine += rleaf(x, y, i % 2 ? 40 : 140, 1.3) + rose(x + (i % 2 ? 10 : -10), y + 8, 7 + (i % 3) * 2, ["#e45b7c","#f4a6b6","#d9476b"][i % 3]); }
  let box = "";
  for (let i = 0; i < 6; i++) box += rose(22 + i * 15, 424, 7 + (i % 2) * 2, ["#e45b7c","#f4a6b6","#fff0e0","#d9476b"][i % 4], "#a82a4c") + rleaf(18 + i * 15, 432, 100 + i * 20, 1);
  return `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style="display:block">
  <defs>
    <linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2a4a"/><stop offset="1" stop-color="#e8a56a"/></linearGradient>
    <radialGradient id="dglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd48a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    <radialGradient id="dlight" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#ffe2a8"/><stop offset=".6" stop-color="#f1a54d"/><stop offset="1" stop-color="#9a5a22"/></radialGradient>
    <linearGradient id="ddoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b3416"/><stop offset=".5" stop-color="#7a4a22"/><stop offset="1" stop-color="#4e2c12"/></linearGradient>
    <linearGradient id="dglass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#e79b3f"/></linearGradient>
    <linearGradient id="dvign" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
  </defs>
  <rect width="400" height="800" fill="url(#dsky)"/>
  ${planks}
  <rect x="0" y="0" width="400" height="106" fill="#3e2616"/>${roofs}<rect x="0" y="100" width="400" height="14" fill="#2c1a0e"/><rect x="0" y="112" width="400" height="5" fill="#000" opacity=".3"/>
  <rect x="0" y="700" width="400" height="70" fill="#7b7466"/><g stroke="#4f4a40" stroke-width="2" opacity=".6"><path d="M0 735h400M70 700v35M180 700v35M300 700v35M120 735v35M250 735v35M360 735v35"/></g>
  <rect x="0" y="768" width="400" height="32" fill="#3f5a2c"/>
  <g class="lant"><circle cx="314" cy="350" r="46" fill="url(#dglow)"/></g>
  <g fill="#2a2420"><path d="M308 322h12l4 10h-20z"/><rect x="304" y="332" width="20" height="30" rx="3" fill="#ffd27a"/><path d="M302 364h24l-4 8h-16z"/></g>
  <g><rect x="12" y="236" width="94" height="170" rx="8" fill="#f2e6cf"/><rect x="21" y="245" width="76" height="152" rx="4" fill="url(#dglass)"/><path d="M59 245v152M21 321h76" stroke="#f2e6cf" stroke-width="5"/><path d="M21 245h24q-6 70-4 152h-20z" fill="#fff" opacity=".35"/><rect x="4" y="400" width="110" height="16" rx="4" fill="#d9c7a4"/><rect x="10" y="416" width="98" height="34" rx="4" fill="#6b3f1c"/>${box}</g>
  <g><path d="M118 700V330Q118 262 200 262T282 330V700Z" fill="#2a1608"/><path d="M126 700V332Q126 272 200 272T274 332V700Z" fill="url(#dlight)"/></g>
  <g id="doorpanel"><path d="M126 700V332Q126 272 200 272T274 332V700Z" fill="url(#ddoor)"/>
    <path d="M142 690V340Q142 292 200 292T258 340V690Z" fill="none" stroke="#3b200c" stroke-width="3" opacity=".7"/><path d="M146 560h108M146 500h108" stroke="#3b200c" stroke-width="3" opacity=".6"/>
    <circle cx="256" cy="520" r="6" fill="#e5b84d"/><rect x="250" y="522" width="12" height="4" rx="2" fill="#b98b22"/>
    <rect x="124" y="360" width="8" height="26" rx="3" fill="#2a2a2a"/><rect x="124" y="620" width="8" height="26" rx="3" fill="#2a2a2a"/></g>
  ${vine}
  <g><path d="M170 392q30 -22 60 0" stroke="#d8c39a" stroke-width="1.6" fill="none"/>${wreath}</g>
  <g><rect x="160" y="424" width="80" height="34" rx="5" fill="#d9b176"/><rect x="160" y="424" width="80" height="34" rx="5" fill="none" stroke="#6a4420" stroke-width="2"/><path d="M174 424l-6 -18M226 424l6 -18" stroke="#c9b48a" stroke-width="1.4"/></g>
  <rect x="86" y="700" width="228" height="14" fill="#8f877a"/><rect x="72" y="714" width="256" height="18" fill="#a29a8b"/><rect x="58" y="732" width="284" height="20" fill="#b3ab9b"/>
  <g><path d="M46 690h42l-6 36h-30z" fill="#a45b36"/><rect x="42" y="684" width="50" height="10" rx="3" fill="#b9693f"/><path d="M312 690h42l-6 36h-30z" fill="#a45b36"/><rect x="308" y="684" width="50" height="10" rx="3" fill="#b9693f"/></g>
  <g>${rose(322, 674, 9)}${rleaf(330, 672, 20, 1.2)}${rleaf(310, 676, 160, 1.2)}${rose(340, 680, 8, "#f4a6b6", "#c9577a")}</g>
  <rect width="400" height="800" fill="url(#dvign)"/></svg>`;
}

// ===== الغرفة: طبقة الجدران والأشياء المعلّقة =====
const R_DEFS = `<defs>
  <linearGradient id="wd1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b57a3a"/><stop offset="1" stop-color="#8a5526"/></linearGradient>
  <linearGradient id="wd2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a22"/><stop offset="1" stop-color="#5a3414"/></linearGradient>
  <linearGradient id="plank" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".12" stop-color="#fff" stop-opacity=".05"/><stop offset=".6" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
  <pattern id="pw" width="270" height="500" patternUnits="userSpaceOnUse">
    <rect width="90" height="500" fill="#c18a48"/><rect x="90" width="90" height="500" fill="#b4793a"/><rect x="180" width="90" height="500" fill="#bb8140"/>
    <rect width="270" height="500" fill="none"/>
    <g>${grain(270, 500, 70, "#3a1d08", .16)}</g>
    <rect width="90" height="500" fill="url(#plank)"/><rect x="90" width="90" height="500" fill="url(#plank)"/><rect x="180" width="90" height="500" fill="url(#plank)"/>
    <path d="M0 0v500M90 0v500M180 0v500" stroke="#2f1606" stroke-opacity=".55" stroke-width="3"/>
    <circle cx="40" cy="150" r="5" fill="#5b3414" opacity=".6"/><circle cx="140" cy="360" r="4" fill="#5b3414" opacity=".6"/><circle cx="225" cy="90" r="5" fill="#5b3414" opacity=".6"/>
  </pattern>
  <pattern id="pf" width="600" height="180" patternUnits="userSpaceOnUse">
    <rect width="600" height="60" fill="#a8672d"/><rect y="60" width="600" height="60" fill="#9a5c27"/><rect y="120" width="600" height="60" fill="#b0702f"/>
    <g>${grain(600, 180, 60, "#2f1606", .2).replace(/M([\d.]+) ([\d.]+)q([-\d.]+) ([\d.]+) ([-\d.]+) ([\d.]+)/g, (m, x, y, a, b, c, d) => `M${x} ${y}q${b} ${a} ${d} ${c}`)}</g>
    <path d="M0 60h600M0 120h600M0 0h600" stroke="#2b1405" stroke-opacity=".6" stroke-width="3"/><path d="M180 0v60M420 60v60M90 120v60M480 120v60" stroke="#2b1405" stroke-opacity=".5" stroke-width="3"/>
  </pattern>
  <linearGradient id="floorfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
  <linearGradient id="walfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0d04" stop-opacity=".6"/><stop offset=".25" stop-color="#1b0d04" stop-opacity=".1"/><stop offset=".85" stop-color="#1b0d04" stop-opacity=".18"/><stop offset="1" stop-color="#1b0d04" stop-opacity=".5"/></linearGradient>
  <radialGradient id="warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".8"/><stop offset=".5" stop-color="#ff9f3a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9f3a" stop-opacity="0"/></radialGradient>
  <radialGradient id="dayl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6" stop-opacity=".7"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>
  <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1431"/><stop offset="1" stop-color="#2f3f7a"/></linearGradient>
  <linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ff"/><stop offset=".6" stop-color="#d7efff"/><stop offset="1" stop-color="#9ec978"/></linearGradient>
  <linearGradient id="gardn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".45" stop-color="#cfe8c0"/><stop offset="1" stop-color="#5e9a3d"/></linearGradient>
  <linearGradient id="linen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecdcb8"/><stop offset="1" stop-color="#d8c293"/></linearGradient>
  <linearGradient id="curt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9dcc2"/><stop offset=".5" stop-color="#f6ecd6"/><stop offset="1" stop-color="#d9c9a8"/></linearGradient>
  <linearGradient id="iron" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c1c20"/><stop offset=".45" stop-color="#3d3d45"/><stop offset="1" stop-color="#16161a"/></linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d27a"/><stop offset="1" stop-color="#a97b22"/></linearGradient>
  <linearGradient id="sofa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9c4a3a"/><stop offset="1" stop-color="#6d2c22"/></linearGradient>
  <linearGradient id="sofa2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b65a47"/><stop offset="1" stop-color="#8a3a2c"/></linearGradient>
  <linearGradient id="glassb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f7ff" stop-opacity=".75"/><stop offset="1" stop-color="#9fd3ee" stop-opacity=".45"/></linearGradient>
</defs>`;

function roomBg(){
  let s = R_DEFS;
  // الجدران الأربعة
  [[0, 900], [900, 1900], [1900, 2800], [2800, 3200]].forEach(([a, b], i) => {
    s += `<rect x="${a}" y="0" width="${b-a}" height="790" fill="url(#pw)"/><rect x="${a}" y="0" width="${b-a}" height="790" fill="${["#000","#fff","#000","#fff"][i]}" opacity="${[.08,.03,.16,.0][i]}"/>`;
  });
  s += `<rect width="3200" height="790" fill="url(#walfade)"/>`;
  [900, 1900, 2800].forEach(x => s += `<rect x="${x-20}" y="0" width="40" height="790" fill="url(#wd2)"/><rect x="${x-20}" y="0" width="6" height="790" fill="#fff" opacity=".08"/><rect x="${x+14}" y="0" width="6" height="790" fill="#000" opacity=".25"/>`);
  // السقف والعوارض
  s += `<rect width="3200" height="120" fill="#4a2a12"/><rect y="86" width="3200" height="34" fill="url(#wd2)"/><rect y="116" width="3200" height="6" fill="#000" opacity=".4"/>`;
  for (let x = 120; x < 3200; x += 420) s += `<rect x="${x}" y="0" width="46" height="122" fill="#5f3a1b"/><rect x="${x}" y="0" width="5" height="122" fill="#fff" opacity=".1"/>`;
  s += `<rect x="0" y="0" width="3200" height="120" fill="#000" opacity=".25"/>`;
  // الأرضية
  s += `<rect y="772" width="3200" height="228" fill="url(#pf)"/><rect y="772" width="3200" height="228" fill="url(#floorfade)"/><rect y="740" width="3200" height="38" fill="url(#wd2)"/><rect y="740" width="3200" height="5" fill="#fff" opacity=".12"/><rect y="772" width="3200" height="8" fill="#000" opacity=".4"/>`;

  // 1) خطاف المفتاح: الإعدادات
  s += `${wd(50, 262, 150, 50, "url(#wd2)", 8)}${lightEdge(50, 262, 150, 50)}`;
  [80, 125, 170].forEach(x => s += `<circle cx="${x}" cy="290" r="7" fill="url(#brass)"/><rect x="${x-2}" y="290" width="4" height="14" fill="#a97b22"/>`);
  s += `<g><path d="M125 297v52" stroke="#d6b04f" stroke-width="5"/><circle cx="125" cy="368" r="17" fill="none" stroke="url(#brass)" stroke-width="8"/><circle cx="125" cy="368" r="5" fill="#7a4a22"/><path d="M125 385v62M125 415h16M125 440h22" stroke="url(#brass)" stroke-width="8" stroke-linecap="round"/><path d="M96 296l-8 52 18 14z" fill="#8a3a2c" opacity=".85"/></g>`;

  // 2) النافذة الليلية: زعلان منك
  s += `${wd(260, 200, 290, 370, "url(#wd2)", 10)}<rect x="282" y="222" width="246" height="326" fill="url(#night)"/>
    <g fill="#fff">${[[310,260],[350,300],[420,250],[480,290],[500,350],[330,380],[450,330]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.2+i%2}" opacity=".9"/>`).join("")}</g>
    <circle cx="470" cy="276" r="26" fill="#f3efdc"/><circle cx="480" cy="270" r="22" fill="#0b1431" opacity=".0"/>
    <path d="M282 470l50-80 36 48 44-92 58 112 58-40v152H282z" fill="#1b2650"/><path d="M282 510l70-60 50 40 60-56 66 70v54H282z" fill="#101a3d"/>
    <path d="M405 222v326M282 385h246" stroke="#5a3414" stroke-width="12"/><path d="M282 222h246v326H282z" fill="none" stroke="#2a1608" stroke-width="3"/>
    ${wd(240, 566, 330, 24, "url(#wd1)", 5)}<rect x="282" y="222" width="246" height="326" fill="#0b1431" opacity=".0"/>`;

  // 3) لوحة العدادات
  s += `${wd(620, 170, 270, 400, "url(#wd2)", 14)}<rect x="640" y="190" width="230" height="360" rx="8" fill="#3b2410"/><rect x="640" y="190" width="230" height="360" rx="8" fill="url(#plank)" opacity=".5"/>
    <path d="M700 170v-40M810 170v-40M700 130h110" stroke="#d6b04f" stroke-width="3" fill="none"/>`;

  // 4) حائط الذكريات
  s += `${wd(980, 180, 420, 430, "url(#wd2)", 12)}<rect x="1000" y="200" width="380" height="390" rx="6" fill="url(#linen)"/><rect x="1000" y="200" width="380" height="390" rx="6" fill="#000" opacity=".06"/>
    <path d="M1000 262Q1190 300 1380 262M1000 442Q1190 482 1380 442" stroke="#8b6a3a" stroke-width="3" fill="none"/>`;
  const pics = [["#9fd3ff","#6fae52"],["#ffd1a0","#d9476b"],["#c9b6ff","#7ab8ff"],["#ffe08a","#e8894a"],["#a6e3c1","#4d9a72"],["#f9b6c9","#b4496b"]];
  pics.forEach(([a, b], i) => {
    const col = i % 3, row = i / 3 | 0, x = 1022 + col * 118 + (row ? 14 : 0), y = 290 + row * 150 - (col === 1 ? 6 : 0), rot = [-5, 3, -2, 4, -4, 2][i];
    s += `<g transform="rotate(${rot} ${x+48} ${y+55})"><rect x="${x-5}" y="${y-5}" width="106" height="124" rx="3" fill="#fff9ec" stroke="#cdb98c"/><rect x="${x+3}" y="${y+3}" width="90" height="90" fill="${a}"/><path d="M${x+3} ${y+93}l28-34 22 22 18-18 22 30z" fill="${b}"/><circle cx="${x+70}" cy="${y+26}" r="9" fill="#fff6d0"/><rect x="${x+41}" y="${y-14}" width="14" height="26" rx="3" fill="#c79a5b"/></g>`;
  });

  // 5) تقويم المناسبات
  s += `${wd(1450, 236, 150, 250, "url(#wd2)", 10)}<rect x="1464" y="276" width="122" height="196" fill="#f6ecd6"/><rect x="1464" y="250" width="122" height="30" fill="#a8453a"/>
    <path d="M1488 250v-14M1562 250v-14" stroke="#d6b04f" stroke-width="5"/><g stroke="#c8b78f" stroke-width="1.5">${[0,1,2,3].map(i=>`<path d="M1464 ${312+i*40}h122"/>`).join("")}${[1,2,3].map(i=>`<path d="M${1464+i*30} 286v186"/>`).join("")}</g>
    <path d="M1525 400c-18-12-20-24-12-30 8-5 12 2 12 2s4-7 12-2c8 6 6 18-12 30z" fill="#d9476b"/>`;

  // 6) نافذة النهار والحمامة
  s += `${wd(1650, 190, 250, 460, "url(#wd1)", 12)}<rect x="1676" y="216" width="198" height="410" fill="url(#day)"/>
    <path d="M1676 540q30-60 60-30t60-24 78 50v90h-198z" fill="#7fae5a"/><path d="M1690 560q18-34 40-10M1790 540q22-30 44 6" stroke="#5e8c3f" stroke-width="12" fill="none"/>
    <circle cx="1830" cy="270" r="60" fill="url(#dayl)"/><circle cx="1830" cy="270" r="20" fill="#fff6c4"/>
    <path d="M1775 216v410M1676 400h198" stroke="#8a5526" stroke-width="12"/><path d="M1676 216h198v410h-198z" fill="none" stroke="#5a3414" stroke-width="3"/>
    <g class="sway"><path d="M1656 200h72q14 130 6 270q-30 14-46 0q-8 90-32 130h-12z" fill="url(#curt)"/><path d="M1680 210q6 150 0 370M1702 210q6 150 0 330" stroke="#bda97f" stroke-width="2" fill="none" opacity=".7"/></g>
    <g class="sway2"><path d="M1894 200h-72q-14 130-6 270q30 14 46 0q8 90 32 130h12z" fill="url(#curt)"/><path d="M1870 210q-6 150 0 370M1848 210q-6 150 0 330" stroke="#bda97f" stroke-width="2" fill="none" opacity=".7"/></g>
    <rect x="1630" y="196" width="290" height="14" rx="6" fill="url(#brass)"/>
    ${wd(1620, 640, 310, 28, "url(#wd1)", 6)}${lightEdge(1620, 640, 310, 28)}`;

  // 7) الحامل: من إيدي لقلبك
  s += `<g><path d="M2010 860l60-460M2150 860l-60-460M2080 860v-380" stroke="#6b3f1c" stroke-width="12" stroke-linecap="round"/>
    <rect x="1998" y="350" width="170" height="226" rx="4" fill="#f6efe1" stroke="#7a4a22" stroke-width="10"/><path d="M2012 560l44-70 32 40 24-30 42 60z" fill="#7fae5a" opacity=".75"/><circle cx="2132" cy="400" r="18" fill="#ffd27a"/>
    <path d="M2083 478c-26-20-30-40-18-50 12-8 18 4 18 4s6-12 18-4c12 10 8 30-18 50z" fill="#d9476b"/>
    <rect x="1990" y="590" width="190" height="16" rx="4" fill="url(#wd1)"/><circle cx="2020" cy="582" r="7" fill="#d9476b"/><circle cx="2050" cy="582" r="7" fill="#4a90e2"/><circle cx="2080" cy="582" r="7" fill="#f2c94c"/><circle cx="2110" cy="582" r="7" fill="#6fae52"/></g>`;

  // 8) المدفأة
  s += `<rect x="2300" y="124" width="46" height="560" fill="url(#iron)"/><rect x="2290" y="150" width="66" height="14" fill="#2a2a30"/><rect x="2290" y="330" width="66" height="14" fill="#2a2a30"/>
    <ellipse cx="2330" cy="640" rx="330" ry="260" fill="url(#warm)" class="glow"/>
    <path d="M2218 690v-70q0-30 28-34h170q28 4 28 34v70z" fill="url(#iron)"/><path d="M2210 590l20-30h196l20 30z" fill="#26262c"/><rect x="2238" y="620" width="186" height="120" rx="8" fill="#101014"/>
    <rect x="2252" y="632" width="158" height="86" rx="6" fill="#2a1408"/>
    <g class="fire"><path d="M2290 716c-16-30 4-50 10-72 8 18 22 24 16 44 12-6 24-26 20-40 24 22 30 60 14 68z" fill="#ff8a1f"/><path d="M2310 716c-10-20 4-34 8-48 8 12 16 18 10 34 10-4 14-12 12-22 14 14 14 32 6 36z" fill="#ffd34d"/></g>
    <path d="M2262 720l60-20M2380 720l-56-18" stroke="#5a3414" stroke-width="12" stroke-linecap="round"/>
    <rect x="2236" y="736" width="190" height="18" rx="3" fill="#18181c"/><rect x="2220" y="754" width="30" height="30" fill="#18181c"/><rect x="2406" y="754" width="30" height="30" fill="#18181c"/>
    <rect x="2150" y="778" width="360" height="16" rx="4" fill="#26262c" opacity=".75"/>`;

  // 9) باب الحديقة الخلفية: المزرعة
  s += `${wd(2600, 180, 220, 600, "url(#wd2)", 10)}<rect x="2620" y="200" width="180" height="560" fill="#4b2c12"/>
    <rect x="2630" y="210" width="160" height="330" fill="url(#gardn)"/>
    <path d="M2630 480q40-26 80 0t80-6v66h-160z" fill="#4f8a35"/>${[[2660,490,"#e45b7c"],[2700,500,"#f2c94c"],[2744,488,"#fff"],[2776,500,"#9b6bd6"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><path d="M${x} ${y}v34" stroke="#3d6e28" stroke-width="3"/>`).join("")}
    <path d="M2710 210v330M2630 320h160M2630 430h160" stroke="#6b3f1c" stroke-width="9"/><path d="M2630 210h160v330h-160z" fill="none" stroke="#2a1608" stroke-width="3"/>
    <path d="M2630 210h60l-40 330h-20z" fill="#fff" opacity=".18"/>
    <rect x="2630" y="552" width="160" height="196" rx="4" fill="url(#wd1)" stroke="#3a1d08" stroke-width="4"/><rect x="2646" y="570" width="128" height="160" rx="4" fill="none" stroke="#3a1d08" stroke-width="3" opacity=".6"/>
    <circle cx="2780" cy="560" r="9" fill="url(#brass)"/>
    <path d="M2610 770q100 16 200 0v20h-200z" fill="#8a6a3a"/>`;

  // 10) رف الهدايا
  s += `${wd(2850, 318, 320, 22, "url(#wd1)", 5)}${lightEdge(2850, 318, 320, 22)}${wd(2850, 478, 320, 22, "url(#wd1)", 5)}${lightEdge(2850, 478, 320, 22)}
    ${[2872, 3130].map(x => `<path d="M${x} 340v50l24-50zM${x} 500v50l24-50z" fill="#4a2a12"/>`).join("")}
    <path d="M2870 200q140 40 280 0" stroke="#d6b04f" stroke-width="2" fill="none"/>${[2890,2950,3010,3070,3130].map((x,i)=>`<circle cx="${x}" cy="${216+Math.abs(Math.sin(i*1.3))*18}" r="7" fill="#ffd27a" class="glow"/>`).join("")}`;
  return `<svg viewBox="0 0 ${RW} ${RH}" preserveAspectRatio="none" width="100%" height="100%" style="display:block">${s}</svg>`;
}

// ===== طبقة الأثاث الأمامية =====
function roomFg(){
  let s = R_DEFS;
  const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".35"/>`;
  // سجادة تحت الكنبة
  s += `<ellipse cx="1370" cy="905" rx="470" ry="66" fill="#7b2f2a"/><ellipse cx="1370" cy="905" rx="440" ry="54" fill="none" stroke="#e8c98a" stroke-width="5" stroke-dasharray="14 10"/><ellipse cx="1370" cy="905" rx="400" ry="44" fill="#8f3a33"/>
    <ellipse cx="2400" cy="930" rx="190" ry="40" fill="#e9dcc2"/><ellipse cx="2400" cy="930" rx="160" ry="30" fill="none" stroke="#a8453a" stroke-width="4"/>`;
  // مصباح أرضي
  s += `${shadow(940, 905, 50, 10)}<rect x="934" y="470" width="12" height="440" fill="url(#brass)"/><path d="M885 470l30-110h50l30 110z" fill="#f6dfaa"/><path d="M885 470l30-110h50l30 110z" fill="#ffcf7a" opacity=".6"/><ellipse cx="940" cy="520" rx="170" ry="160" fill="url(#warm)" class="glow"/><ellipse cx="940" cy="905" rx="44" ry="12" fill="#6b4a1f"/>`;
  // الكنبة
  s += `${shadow(1370, 892, 360, 24)}
    <rect x="1040" y="590" width="660" height="200" rx="46" fill="url(#sofa)"/><rect x="1040" y="590" width="660" height="30" rx="20" fill="#fff" opacity=".08"/>
    <rect x="1010" y="700" width="110" height="170" rx="40" fill="url(#sofa2)"/><rect x="1620" y="700" width="110" height="170" rx="40" fill="url(#sofa2)"/>
    <rect x="1096" y="740" width="540" height="110" rx="26" fill="url(#sofa2)"/><path d="M1370 745v102" stroke="#5d231b" stroke-width="3"/>
    <rect x="1096" y="740" width="540" height="14" rx="7" fill="#fff" opacity=".1"/>
    ${[1060,1660].map(x=>`<rect x="${x}" y="860" width="26" height="36" rx="6" fill="#3a1d08"/>`).join("")}
    <g transform="rotate(-8 1180 700)"><rect x="1130" y="650" width="110" height="100" rx="22" fill="#e8c98a"/><path d="M1146 670h78M1146 690h78M1146 710h78" stroke="#b98b4a" stroke-width="3"/></g>
    <g transform="rotate(8 1540 700)"><rect x="1490" y="650" width="110" height="100" rx="22" fill="#4a6b8a"/><path d="M1505 665q40 20 80 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/></g>
    <g><path d="M1370 745c-30-24-36-48-20-58 14-8 20 6 20 6s6-14 20-6c16 10 10 34-20 58z" fill="#f07b94" transform="translate(0 -30) scale(1.0)" transform-origin="1370 700"/><rect x="1318" y="668" width="104" height="82" rx="22" fill="#f4c6cf" opacity="0"/></g>
    <path d="M1620 760q60 10 90 90l-60 8q-10-60-60-80z" fill="#6a8f57" opacity=".92"/><path d="M1630 790h64M1640 820h56" stroke="#4d7040" stroke-width="3"/>`;
  // طاولة القهوة مع لوح الألعاب
  s += `${shadow(1890, 905, 150, 14)}<rect x="1760" y="800" width="270" height="22" rx="8" fill="url(#wd1)"/>${lightEdge(1760, 800, 270, 22)}
    ${[1782,1992].map(x=>`<rect x="${x}" y="822" width="16" height="80" fill="url(#wd2)"/>`).join("")}
    <g transform="translate(1790 770)"><rect width="120" height="34" fill="#f2e2bf"/>${[0,1,2,3,4,5].map(i=>`<rect x="${i*20}" y="${(i%2)*17}" width="20" height="17" fill="#8a3a2c"/><rect x="${i*20}" y="${17-(i%2)*17}" width="20" height="17" fill="#3a2a1a"/>`).join("")}</g>
    <g><rect x="1930" y="770" width="30" height="30" rx="6" fill="#fff" stroke="#999"/>${[[1938,778],[1952,792],[1945,785]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#222"/>`).join("")}<rect x="1966" y="778" width="26" height="22" rx="5" fill="#d9476b" transform="rotate(14 1980 790)"/></g>
    <path d="M1990 800q10-30 26-26" stroke="#d6b04f" stroke-width="3" fill="none"/>`;
  // صندوق الرسائل المستقبلية
  s += `${shadow(2150, 905, 110, 12)}<rect x="2060" y="790" width="180" height="116" rx="10" fill="url(#wd1)"/><path d="M2060 800q90-50 180 0v-30q-90-52-180 0z" fill="url(#wd2)"/>
    <rect x="2060" y="826" width="180" height="10" fill="url(#iron)"/><rect x="2090" y="780" width="12" height="126" fill="url(#iron)"/><rect x="2198" y="780" width="12" height="126" fill="url(#iron)"/>
    <rect x="2136" y="818" width="28" height="30" rx="4" fill="url(#brass)"/><circle cx="2150" cy="832" r="4" fill="#5a3414"/>
    <g transform="rotate(-10 2150 760)"><rect x="2118" y="738" width="66" height="44" rx="3" fill="#fff6e2" stroke="#c8b78f"/><path d="M2118 738l33 24 33-24" stroke="#c8b78f" fill="none"/><circle cx="2151" cy="764" r="8" fill="#b53a3a"/></g>`;
  // طاولة جانبية مع كوب شاي: المزاج
  s += `${shadow(880, 905, 60, 9)}<ellipse cx="880" cy="808" rx="56" ry="10" fill="url(#wd1)"/><rect x="872" y="814" width="16" height="86" fill="url(#wd2)"/><ellipse cx="880" cy="902" rx="40" ry="7" fill="url(#wd2)"/>
    <g><ellipse cx="880" cy="796" rx="30" ry="6" fill="#d9c9a8"/><path d="M852 760h56l-6 38h-44z" fill="#fff6e8"/><path d="M908 768q22 0 18 16t-20 10" stroke="#fff6e8" stroke-width="6" fill="none"/><ellipse cx="880" cy="762" rx="26" ry="5" fill="#b0652f"/>
    <g class="steam" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"><path d="M868 750q-8-14 0-26t0-24"/><path d="M890 748q-8-14 0-26t0-24"/></g></g>`;
  // كرسي القلعة مع الشمعة: زعلان منك
  s += `${shadow(430, 905, 190, 18)}<rect x="318" y="610" width="230" height="230" rx="46" fill="url(#sofa)" transform="skewX(-2)"/><rect x="330" y="620" width="206" height="40" rx="20" fill="#fff" opacity=".08"/>
    <rect x="296" y="740" width="90" height="120" rx="30" fill="url(#sofa2)"/><rect x="480" y="740" width="90" height="120" rx="30" fill="url(#sofa2)"/><rect x="352" y="772" width="160" height="90" rx="22" fill="url(#sofa2)"/>
    ${[310,530].map(x=>`<rect x="${x}" y="858" width="20" height="36" rx="5" fill="#3a1d08"/>`).join("")}
    <path d="M345 790q70 24 140 0v30q-70 26-140 0z" fill="#3d4b66" opacity=".9"/>
    <ellipse cx="660" cy="800" rx="48" ry="9" fill="url(#wd1)"/><rect x="652" y="806" width="16" height="92" fill="url(#wd2)"/><ellipse cx="660" cy="900" rx="36" ry="7" fill="url(#wd2)"/>
    <g><path d="M642 796q-4-34 6-60h24q10 26 6 60z" fill="#f3ead2"/><path d="M646 748q-6 20 0 38q5-14 6-6q3 18 8 6q3 22 6 0q6 16 8 0q4 10 4-20z" fill="#fffaf0"/><ellipse cx="660" cy="798" rx="26" ry="7" fill="#f3ead2"/><path d="M634 800q-10 8 0 12q18 6 52 0q10-4 0-12z" fill="#efe3c4" opacity=".9"/>
    <path d="M660 736v-12" stroke="#2a1d10" stroke-width="2"/><path class="flame" d="M660 726c-9-10-4-22 0-30 4 8 9 20 0 30z" fill="#ffb347"/><path class="flame" d="M660 726c-4-6-2-12 0-16 2 4 4 10 0 16z" fill="#fff2b0"/><ellipse cx="660" cy="712" rx="60" ry="52" fill="url(#warm)" class="glow"/></g>`;
  // الكرة الأرضية: موقعي
  s += `${shadow(2930, 905, 70, 10)}<rect x="2924" y="810" width="12" height="90" fill="url(#brass)"/><ellipse cx="2930" cy="900" rx="42" ry="8" fill="url(#wd2)"/>
    <g transform="rotate(14 2930 770)"><circle cx="2930" cy="770" r="62" fill="#4a90c8"/><path d="M2888 746q20-24 40-8t8 34-30 16-18-26zM2946 776q20-8 30 12t-12 36-18-48z" fill="#7fae5a"/><circle cx="2930" cy="770" r="62" fill="none" stroke="url(#brass)" stroke-width="8"/><path d="M2884 740q46 26 92 0" stroke="#fff" stroke-opacity=".3" fill="none"/></g>`;
  // نبتة زاوية
  s += `${shadow(3090, 910, 70, 10)}<path d="M3050 830h80l-10 78h-60z" fill="#a45b36"/><rect x="3044" y="822" width="92" height="14" rx="4" fill="#b9693f"/><path d="M3090 826q-60-70-40-150M3090 826q4-90 30-160M3090 826q54-40 70-110" stroke="#4d7a38" stroke-width="7" fill="none" stroke-linecap="round"/>${[[3050,682,-30],[3120,672,30],[3160,720,60],[3070,740,-50],[3110,760,40]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="34" ry="14" transform="rotate(${r} ${x} ${y})" fill="#5d8f42"/>`).join("")}`;
  return `<svg viewBox="0 0 ${RW} ${RH}" preserveAspectRatio="none" width="100%" height="100%" style="display:block">${s}</svg>`;
}

// الحمامة الواقفة على الشباك مع الرسالة الملفوفة (الطاقة تدور بالرأس)
const DOVE = `<svg viewBox="0 0 160 130" width="100%" height="100%" overflow="visible"><g class="dove">
  <ellipse cx="82" cy="118" rx="52" ry="7" fill="#000" opacity=".25"/>
  <path d="M30 96q-6-26 18-46t46-8q22 6 26 34t-14 38q-30 10-56 0q-14-6-20-18z" fill="#f4f6fa"/><path d="M30 96q-14 12-26 8q14-4 16-12z" fill="#dfe5ee"/>
  <path d="M52 78q20-16 50-6q-6 26-32 30q-14 0-18-24z" fill="#dce3ee"/><path d="M56 82q18-10 38-4" stroke="#c3cddc" stroke-width="3" fill="none"/>
  <path d="M60 106l-4 12M80 108l-2 10" stroke="#e0866a" stroke-width="4" stroke-linecap="round"/>
  <g class="head"><circle cx="112" cy="46" r="17" fill="#f7f9fc"/><path d="M127 44l14 4-14 6z" fill="#f3b25e"/><circle cx="118" cy="42" r="3.2" fill="#1c2230"/><circle cx="119" cy="41" r="1" fill="#fff"/><path d="M98 38q4-12 18-12" stroke="#dfe5ee" stroke-width="4" fill="none"/></g>
</g></svg>`;
const LETTER = `<svg viewBox="0 0 90 60" width="100%" height="100%"><g transform="rotate(-8 45 30)"><rect x="6" y="14" width="78" height="30" rx="14" fill="#f8efd8" stroke="#cdb98c" stroke-width="1.5"/><ellipse cx="14" cy="29" rx="9" ry="14" fill="#efe1bf" stroke="#cdb98c"/><ellipse cx="76" cy="29" rx="9" ry="14" fill="#efe1bf" stroke="#cdb98c"/><path d="M40 14q5 15 0 30M52 14q5 15 0 30" stroke="#d6c398" stroke-width="1" fill="none"/><path d="M24 29h40" stroke="#c0392b" stroke-width="3"/><circle cx="46" cy="29" r="6" fill="#c0392b"/><path d="M46 33c-4-3-5-5-3-6 2-1 3 1 3 1s1-2 3-1c2 1 1 3-3 6z" fill="#fff"/></g></svg>`;
