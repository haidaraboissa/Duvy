// Duvy+: علامات القفل في الواجهة. المنع الحقيقي على السيرفر (update-0.37).
let PLUS = {on:false, plus:false};
const plusLocked = () => PLUS.on && !PLUS.plus;
const plusMark = paid => paid && plusLocked() ? " 💎" : "";
Object.entries({
  ar:"هاي الميزة ضمن Duvy+ 💎", en:"This is part of Duvy+ 💎", de:"Das gehört zu Duvy+ 💎", es:"Esto es parte de Duvy+ 💎",
  fa:"این ویژگی بخشی از Duvy+ است 💎", fr:"Ceci fait partie de Duvy+ 💎", hi:"यह Duvy+ का हिस्सा है 💎", id:"Ini bagian dari Duvy+ 💎",
  ja:"これは Duvy+ の機能です 💎", ko:"Duvy+ 전용 기능이에요 💎", pt:"Isto faz parte do Duvy+ 💎", ru:"Это входит в Duvy+ 💎",
  tr:"Bu özellik Duvy+ içinde 💎", zh:"这是 Duvy+ 功能 💎"
}).forEach(([l, s]) => { if (T[l]) T[l].plus_only = s; });
const plusRefresh = () => { if (session) rpc("plus_info").then(v => { if (v) PLUS = v; }).catch(()=>{}); };
setTimeout(plusRefresh, 1500);
setInterval(plusRefresh, 30000);
