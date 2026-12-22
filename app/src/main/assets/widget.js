/* Home-screen widget sync (Android). The widget is a Duvy+ perk; native shows a lock until unlocked. */
(() => {
  const push = () => {
    try {
      if (!session || typeof couple === "undefined" || !couple || !couple.since) return;
      nat({cmd:"widget", partner:couple.partner_name || "", since:new Date(couple.since).getTime(),
           locked: typeof plusLocked === "function" && plusLocked(), days:t("days"), lock:t("plus_only")});
    } catch(e){}
  };
  const open = window.showHome;
  window.showHome = function(){ open.apply(this, arguments); push(); };
  setInterval(push, 60000);
  const lo = window.bindLogout;
  if (lo) window.bindLogout = function(){
    lo.apply(this, arguments);
    const b = document.getElementById("out"), old = b && b.onclick;
    if (b && old) b.onclick = function(){ try { nat({cmd:"widget", clear:true}); } catch(e){} return old.apply(this, arguments); };
  };
})();
