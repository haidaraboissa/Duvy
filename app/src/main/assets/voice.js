/* Hold-to-record voice button: hold = record, slide up = send, slide sideways / release = cancel */
(function(){
  const TT = {
    ar:{vh_hold:"🎙️ اسحب للأعلى للإرسال · جنباً أو فلّت للإلغاء",vh_send:"⬆️ فلّت للإرسال",vh_cancel:"🗑️ فلّت للإلغاء",vh_short:"اضغط مطوّلاً للتسجيل"},
    en:{vh_hold:"🎙️ Slide up to send · sideways or release to cancel",vh_send:"⬆️ Release to send",vh_cancel:"🗑️ Release to cancel",vh_short:"Press and hold to record"}
  };
  for (const l in TT) { try { Object.assign(T[l] = T[l] || {}, TT[l]); } catch(e){} }
  const css = document.createElement("style");
  css.textContent = "#vhint{position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:rgba(30,20,30,.88);color:#fff;padding:10px 16px;border-radius:22px;font-size:14px;z-index:9999;pointer-events:none;max-width:90%;text-align:center}#vhint.send{background:#1b8a4b}#vhint.cancel{background:#b3261e}.mic.rec,#mic.rec{transform:scale(1.35);transition:transform .15s}#mic{touch-action:none;-webkit-user-select:none;user-select:none}";
  document.head.appendChild(css);
  const tr = k => (typeof t === "function" ? t(k) : k);
  window.holdMic = function(mic, onBlob, alive, run){
    let rec = null, chunks = [], stream = null, mode = "hold", x0 = 0, y0 = 0, down = false, hint = null, timer = null;
    const say = (m, c) => { if (!hint){ hint = document.createElement("div"); hint.id = "vhint"; document.body.appendChild(hint); } hint.className = c || ""; hint.textContent = tr(m); };
    const hide = () => { if (hint){ hint.remove(); hint = null; } mic.classList.remove("rec"); };
    const finish = send => {
      down = false; clearTimeout(timer);
      if (!rec){ hide(); return; }
      const r = rec; r.__send = send; hide();
      if (r.state === "recording") r.stop();
    };
    mic.style.touchAction = "none";
    mic.oncontextmenu = e => e.preventDefault();
    mic.onclick = null;
    mic.onpointerdown = async e => {
      e.preventDefault(); if (rec || down) return;
      down = true; mode = "hold"; x0 = e.clientX; y0 = e.clientY;
      try { mic.setPointerCapture(e.pointerId); } catch(_){}
      say("vh_hold");
      try { stream = await navigator.mediaDevices.getUserMedia({audio:true}); }
      catch(_){ down = false; hide(); if (typeof toast === "function") toast(tr("mic")); else alert(tr("mic")); return; }
      if (!down){ stream.getTracks().forEach(x=>x.stop()); hide(); return; }
      chunks = [];
      const r = new MediaRecorder(stream); rec = r; r.__send = false;
      r.ondataavailable = ev => chunks.push(ev.data);
      r.onstop = () => {
        stream.getTracks().forEach(x=>x.stop()); rec = null;
        if (!r.__send || !alive() || !chunks.length) return;
        const type = "audio/" + ((r.mimeType||"audio/webm").split("/")[1]);
        onBlob(new Blob(chunks,{type}), type);
      };
      r.start(); mic.classList.add("rec");
      timer = setTimeout(()=>{ if (down) { mode = "send"; finish(true); } }, 120000);
    };
    mic.onpointermove = e => {
      if (!down) return;
      const dx = Math.abs(e.clientX - x0), dy = y0 - e.clientY;
      if (dx > 70) { mode = "cancel"; say("vh_cancel","cancel"); }
      else if (dy > 70) { mode = "send"; say("vh_send","send"); }
      else { mode = "hold"; say("vh_hold"); }
    };
    mic.onpointerup = () => { if (!down) return; const s = mode === "send"; finish(s); };
    mic.onpointercancel = () => { if (down) finish(false); };
  };
})();

/* Radio announcement banner: scrolling station name instead of the audio bar */
(function(){
  const s = document.createElement("style");
  s.textContent = "#player .rtick{flex:1;min-width:0;overflow:hidden;white-space:nowrap;position:relative;font-weight:700}#player .rtick span{display:inline-block;padding-inline-start:100%;animation:rtick 12s linear infinite}#player .rtick.short span{padding:0;animation:none}@keyframes rtick{to{transform:translateX(-100%)}}[dir=rtl] #player .rtick span{animation-name:rtickr}@keyframes rtickr{to{transform:translateX(100%)}}#player .rlive{background:#d32f2f;color:#fff;border-radius:6px;padding:1px 6px;font-size:11px;margin-inline-end:6px}";
  document.head.appendChild(s);
  window.radioTicker = function(title){
    const w = document.createElement("div"); w.className = "rtick";
    const sp = document.createElement("span");
    sp.textContent = "📻 " + title + "  •  " + title;
    w.append(sp); return w;
  };
})();
