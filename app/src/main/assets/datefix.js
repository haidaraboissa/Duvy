/* Date fields: the system date input shows reversed Arabic letters on some phones.
   Replace every <input type=date> with day / month / year dropdowns (the input stays, hidden, with the same value). */
(function(){
  const css = document.createElement("style");
  css.textContent = ".dsk{display:flex;gap:6px}.dsk select{flex:1;min-width:0;margin:0}";
  document.head.appendChild(css);
  const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const L = (typeof lang !== "undefined" && lang) || "en";
  function months(){ const f = new Intl.DateTimeFormat(L, {month:"long"}); return Array.from({length:12}, (_,i)=>f.format(new Date(2000,i,15))); }
  function skin(inp){
    if (inp.__ds || inp.type !== "date") return; inp.__ds = true;
    const w = document.createElement("div"); w.className = "dsk";
    const d = document.createElement("select"), m = document.createElement("select"), y = document.createElement("select");
    const opt = (s, v, tx) => { const o = document.createElement("option"); o.value = v; o.textContent = tx; s.append(o); };
    opt(d,"",(L==="ar"?"يوم":"Day")); opt(m,"",(L==="ar"?"شهر":"Month")); opt(y,"",(L==="ar"?"سنة":"Year"));
    for (let i = 1; i <= 31; i++) opt(d, String(i).padStart(2,"0"), i);
    months().forEach((n,i)=>opt(m, String(i+1).padStart(2,"0"), n));
    const now = new Date().getFullYear(), birth = /birth/i.test(inp.id);
    if (birth) for (let i = now-12; i >= now-100; i--) opt(y, i, i); else for (let i = now-1; i <= now+10; i++) opt(y, i, i);
    w.append(d, m, y); inp.before(w); inp.style.display = "none";
    const get = () => desc.get.call(inp), set = v => desc.set.call(inp, v);
    const sync = () => { const v = get(); const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); if (p){ if (![...y.options].some(o=>o.value===p[1])) opt(y, p[1], p[1]); y.value = p[1]; m.value = p[2]; d.value = p[3]; } else { y.value = m.value = d.value = ""; } };
    const push = () => { const v = (y.value && m.value && d.value) ? y.value+"-"+m.value+"-"+d.value : ""; if (v && isNaN(new Date(v+"T00:00:00"))) return; set(v); inp.dispatchEvent(new Event("input",{bubbles:true})); inp.dispatchEvent(new Event("change",{bubbles:true})); };
    [d,m,y].forEach(s => s.onchange = push);
    Object.defineProperty(inp, "value", {get, set(v){ set(v); sync(); }, configurable:true});
    sync();
  }
  const scan = r => { if (!r.querySelectorAll) return; if (r.matches && r.matches("input[type=date]")) skin(r); r.querySelectorAll("input[type=date]").forEach(skin); };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.documentElement, {childList:true, subtree:true});
  scan(document);
})();
