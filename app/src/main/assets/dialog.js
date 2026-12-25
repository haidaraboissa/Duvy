// 0.22: نافذة تأكيد من روح التطبيق بدل لافتة المتصفح
Object.assign(T.ar, {ask_ok:"تأكيد",ask_no:"إلغاء"});
Object.assign(T.en, {ask_ok:"Confirm",ask_no:"Cancel"});
(()=>{ const st = document.createElement("style"); st.textContent = `
#askbox{position:fixed;inset:0;background:#0007;display:flex;align-items:center;justify-content:center;padding:24px;z-index:99;animation:askfade .15s ease-out}
#askbox .card{width:100%;max-width:360px;background:var(--pop-bg,#fff);color:var(--ink);text-align:center;padding:22px 18px;border-radius:26px;box-shadow:0 18px 50px #0005;animation:askpop .22s cubic-bezier(.2,1.4,.4,1)}
#askbox p{margin:0 0 6px;font-size:17px;line-height:1.6;white-space:pre-line}
#askbox .row{display:flex;gap:10px;background:none!important;box-shadow:none!important;border:0!important;padding:0!important}#askbox .row button{flex:1}
small.vipcost{display:block;font-weight:800;color:#b8860b;font-size:11px}.wallet{display:block;font-weight:800;margin:4px 0}
@keyframes askfade{from{opacity:0}}@keyframes askpop{from{transform:scale(.85);opacity:0}}`; document.head.append(st); })();
function askBox(text){
  return new Promise(done => {
    const old = document.getElementById("askbox"); if (old) old.remove();
    const box = el("div"), card = el("div","card"), row = el("div","row");
    box.id = "askbox";
    const end = v => { box.remove(); done(v); };
    const ok = el("button","",t("ask_ok")), no = el("button","alt",t("ask_no"));
    ok.onclick = ()=>end(true); no.onclick = ()=>end(false);
    box.onclick = e => { if (e.target===box) end(false); };
    row.append(ok, no);
    const p = el("p"); p.textContent = text;
    card.append(p, row); box.append(card); document.body.append(box);
  });
}
