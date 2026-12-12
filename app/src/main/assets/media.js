// 0.24: الوسائط (صور، فيديو، صوت، ملفات) تُحفظ على الأجهزة فقط. السيرفر ينقلها ثم يحذفها بعد استلام الشريك لها
Object.assign(T.ar, {media_gone:"الملف غير متوفر على هذا الجهاز",att_cam:"📷 كاميرا",att_gal:"🖼️ صورة أو فيديو",att_file:"📁 ملف",att_voice:"🎙️ صوت",
  cam_fail:"ما قدرت أفتح الكاميرا. تأكد من السماح للتطبيق باستخدامها",cam_shot:"التقاط",cam_flip:"قلب",cam_use:"استخدام الصورة",cam_again:"إعادة",saved_dl:"انحفظ بمجلد التنزيلات/Duvy ✅",save_fail:"ما انحفظ الملف",file_open:"فتح / حفظ",big25:"الملف أكبر من 25 ميغا"});
Object.assign(T.en, {media_gone:"File not available on this device",att_cam:"📷 Camera",att_gal:"🖼️ Photo or video",att_file:"📁 File",att_voice:"🎙️ Voice",
  cam_fail:"Couldn't open the camera. Make sure the app is allowed to use it",cam_shot:"Capture",cam_flip:"Flip",cam_use:"Use photo",cam_again:"Retake",saved_dl:"Saved to Downloads/Duvy ✅",save_fail:"Couldn't save the file",file_open:"Open / save",big25:"File is larger than 25 MB"});

// ===== المخزن المحلي (IndexedDB) =====
const MEDIA_MAX = 25 * 1024 * 1024;
const mediaDB = () => new Promise((ok, no) => {
  const r = indexedDB.open("duvy-media", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("f");
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function mediaPut(key, blob, name){
  const db = await mediaDB();
  await new Promise((ok, no) => { const tx = db.transaction("f", "readwrite"); tx.objectStore("f").put({blob, name: name||""}, key); tx.oncomplete = ok; tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); });
}
async function mediaGet(key){
  const db = await mediaDB();
  return new Promise((ok, no) => { const q = db.transaction("f").objectStore("f").get(key); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); });
}
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch(e){}
const mediaUrls = new Map();
async function mediaUrl(key){
  if (mediaUrls.has(key)) return mediaUrls.get(key);
  const r = await mediaGet(key); if (!r) return null;
  const u = URL.createObjectURL(r.blob); mediaUrls.set(key, u); return u;
}

// ينزّل الملف من السيرفر، يحفظه محلياً، يتأكد، ثم يحذفه من السيرفر ويبلّغ أنه استُلم
async function takeMedia(path, ack){
  const r = await api("/storage/v1/object/sign/media/"+path, {json:{expiresIn:600}});
  const res = await fetch(CONFIG.url + "/storage/v1" + r.signedURL);
  if (!res.ok) throw new Error("gone");
  const blob = await res.blob();
  await mediaPut(path, blob);
  const back = await mediaGet(path);
  if (!back || back.blob.size !== blob.size) throw new Error("save");
  let done; try { done = await ack(); } catch(e){}
  // في مجموعة الأصدقاء لا يُحذف الملف من السيرفر إلا بعد أن يستلمه الجميع (الخادم يرجع false قبل ذلك)
  if (done !== false){ try { await api("/storage/v1/object/media/"+path, {method:"DELETE"}); } catch(e){} }
  return mediaUrl(path);
}

// يعرض وسيطاً: محلي أولاً، ثم الاستلام من السيرفر إن كنت المستقبل، وأخيراً الطريقة القديمة للرسائل السابقة
async function loadMedia(row, node, ackRpc){
  const path = row.media_path;
  try {
    if (!row.media_local){
      const r = await api("/storage/v1/object/sign/media/"+path, {json:{expiresIn:86400}});
      node.src = CONFIG.url + "/storage/v1" + r.signedURL; return;
    }
    let url = await mediaUrl(path);
    if (!url && row.sender !== session.uid && !row.media_taken_at) url = await takeMedia(path, () => rpc(ackRpc, {p_id: row.id}));
    if (!url){ node.replaceWith(el("div","content gone",t("media_gone"))); return; }
    node.src = url;
  } catch(e){
    node.replaceWith(el("div","content gone",t("media_gone")));
  }
}

// حجم مقروء واسم مختصر
const sizeText = n => n > 1048576 ? (n/1048576).toFixed(1)+" MB" : Math.max(1, Math.round(n/1024))+" KB";

// بطاقة ملف: تحميل/حفظ بمجلد التنزيلات وفتحه
function fileCard(row, ackRpc){
  const box = el("div","content filecard"), icon = el("span","fi","📄"), info = el("div","fn"), name = el("b","",row.file_name || row.body || "file"), size = el("small","","…");
  info.append(name, size);
  const open = el("button","alt",t("file_open")); open.disabled = true;
  box.append(icon, info, open);
  (async()=>{
    try {
      let rec = await mediaGet(row.media_path);
      if (!rec && row.media_local && row.sender !== session.uid && !row.media_taken_at){ await takeMedia(row.media_path, () => rpc(ackRpc, {p_id: row.id})); rec = await mediaGet(row.media_path); }
      if (!rec) throw new Error("none");
      size.textContent = sizeText(rec.blob.size); open.disabled = false;
      open.onclick = () => saveToPhone(rec.blob, name.textContent);
    } catch(e){ size.textContent = t("media_gone"); }
  })();
  return box;
}

async function saveToPhone(blob, name){
  const mime = blob.type || "application/octet-stream";
  if (native({cmd:"savefile", step:"begin", name, mime}) !== "ok"){ toast(t("save_fail"), ()=>{}); return; }
  try {
    for (let i = 0; i < blob.size; i += 393216){
      const bytes = new Uint8Array(await blob.slice(i, i + 393216).arrayBuffer());
      let s = ""; for (let j = 0; j < bytes.length; j += 8192) s += String.fromCharCode.apply(null, bytes.subarray(j, j + 8192));
      if (native({cmd:"savefile", step:"chunk", b64: btoa(s)}) !== "ok") throw new Error("w");
    }
    native({cmd:"savefile", step:"end"}); toast(t("saved_dl"), ()=>{});
  } catch(e){ native({cmd:"savefile", step:"end"}); toast(t("save_fail"), ()=>{}); }
}

// تصغير الصور قبل الإرسال (الحد الأطول 1600 بكسل)
async function shrinkImage(blob){
  if (!blob.type.startsWith("image/") || blob.type === "image/gif") return blob;
  try {
    const bmp = await createImageBitmap(blob), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    if (k === 1 && blob.size < 1.5*1024*1024) return blob;
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width*k); c.height = Math.round(bmp.height*k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise(ok => c.toBlob(ok, "image/jpeg", 0.82));
    return out && out.size < blob.size ? out : blob;
  } catch(e){ return blob; }
}

// ===== الكاميرا (داخل التطبيق) =====
function cameraShot(){
  return new Promise(done => {
    const wrap = el("div","camview"), vid = el("video"), bar = el("div","cambar");
    vid.autoplay = true; vid.playsInline = true; vid.muted = true;
    const shut = el("button","shutter",""), flip = el("button","alt",t("cam_flip")), close = el("button","alt","✕");
    const use = el("button","",t("cam_use")), again = el("button","alt",t("cam_again"));
    use.hidden = again.hidden = true;
    bar.append(close, shut, flip, again, use); wrap.append(vid, bar); document.body.append(wrap);
    let stream = null, facing = "environment", shot = null;
    const stop = () => { if (stream) stream.getTracks().forEach(x => x.stop()); };
    const end = v => { stop(); wrap.remove(); done(v); };
    const start = async()=>{
      stop();
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing}, width:{ideal:1920}}, audio:false});
        vid.srcObject = stream; await vid.play();
      } catch(e){ toast(t("cam_fail"), ()=>{}); end(null); }
    };
    flip.onclick = ()=>{ facing = facing === "environment" ? "user" : "environment"; start(); };
    close.onclick = ()=>end(null);
    shut.onclick = ()=>{
      const c = document.createElement("canvas"); c.width = vid.videoWidth; c.height = vid.videoHeight;
      c.getContext("2d").drawImage(vid, 0, 0);
      c.toBlob(b => { shot = b; vid.pause(); shut.hidden = flip.hidden = true; use.hidden = again.hidden = false; }, "image/jpeg", 0.9);
    };
    again.onclick = ()=>{ vid.play(); shut.hidden = flip.hidden = false; use.hidden = again.hidden = true; shot = null; };
    use.onclick = ()=>end(shot);
    start();
  });
}

// نافذة اختيار المرفق: كاميرا، معرض، ملف
function attachMenu(){
  return new Promise(done => {
    const box = el("div"), card = el("div","card"), col = el("div","attcol");
    box.id = "askbox";
    const end = v => { box.remove(); done(v); };
    [["cam","att_cam"],["gal","att_gal"],["file","att_file"]].forEach(([k, lab]) => { const b = el("button","alt",t(lab)); b.onclick = ()=>end(k); col.append(b); });
    box.onclick = e => { if (e.target === box) end(null); };
    card.append(col); box.append(card); document.body.append(box);
  });
}
(()=>{ const st = document.createElement("style"); st.textContent = `
.camview{position:fixed;inset:0;background:#000;z-index:120;display:flex;flex-direction:column}
.camview video{flex:1;min-height:0;width:100%;object-fit:cover;background:#000}
.cambar{display:flex;align-items:center;justify-content:space-around;gap:8px;padding:14px 10px calc(14px + env(safe-area-inset-bottom));background:#000}
.cambar button{min-width:56px}
.cambar .shutter{width:70px;height:70px;border-radius:50%;border:5px solid #fff;background:#ffffff33;padding:0}
.attcol{display:flex;flex-direction:column;gap:10px}
.filecard{display:flex;align-items:center;gap:10px;min-width:200px;padding:6px 2px}
.filecard .fi{font-size:34px}.filecard .fn{flex:1;min-width:0;display:flex;flex-direction:column}.filecard .fn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px}
.filecard button{padding:6px 10px;font-size:13px}`; document.head.append(st); })();
