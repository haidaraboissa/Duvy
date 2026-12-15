// إجبار التحديث وإعلان المشرف (update-0.42). أي خطأ بالاتصال = لا شي يظهر
Object.entries({
  ar:["لازم تحدّث Duvy","هالنسخة قديمة وما عاد تشتغل. حدّث التطبيق لتكمّل.","تحديث","إعلان من Duvy","حسناً"],
  en:["Please update Duvy","This version is outdated and no longer works. Update the app to continue.","Update","Message from Duvy","OK"],
  de:["Bitte Duvy aktualisieren","Diese Version ist veraltet und funktioniert nicht mehr. Aktualisiere die App, um fortzufahren.","Aktualisieren","Nachricht von Duvy","OK"],
  es:["Actualiza Duvy","Esta versión es antigua y ya no funciona. Actualiza la app para continuar.","Actualizar","Mensaje de Duvy","Aceptar"],
  fa:["Duvy را به‌روزرسانی کنید","این نسخه قدیمی است و دیگر کار نمی‌کند. برای ادامه برنامه را به‌روزرسانی کنید.","به‌روزرسانی","پیام از Duvy","باشه"],
  fr:["Mets Duvy à jour","Cette version est obsolète et ne fonctionne plus. Mets l'appli à jour pour continuer.","Mettre à jour","Message de Duvy","OK"],
  hi:["Duvy अपडेट करें","यह संस्करण पुराना है और अब काम नहीं करता। जारी रखने के लिए ऐप अपडेट करें।","अपडेट करें","Duvy की ओर से संदेश","ठीक है"],
  id:["Perbarui Duvy","Versi ini sudah lama dan tidak lagi berfungsi. Perbarui aplikasi untuk melanjutkan.","Perbarui","Pesan dari Duvy","OK"],
  ja:["Duvy を更新してください","このバージョンは古く、使えなくなりました。続けるにはアプリを更新してください。","更新","Duvy からのお知らせ","OK"],
  ko:["Duvy를 업데이트해 주세요","이 버전은 오래되어 더 이상 작동하지 않아요. 계속하려면 앱을 업데이트하세요.","업데이트","Duvy 공지","확인"],
  pt:["Atualiza o Duvy","Esta versão está desatualizada e já não funciona. Atualiza a app para continuar.","Atualizar","Mensagem do Duvy","OK"],
  ru:["Обновите Duvy","Эта версия устарела и больше не работает. Обновите приложение, чтобы продолжить.","Обновить","Сообщение от Duvy","ОК"],
  tr:["Duvy'yi güncelle","Bu sürüm eski ve artık çalışmıyor. Devam etmek için uygulamayı güncelle.","Güncelle","Duvy'den mesaj","Tamam"],
  zh:["请更新 Duvy","此版本已过时，无法继续使用。请更新应用后继续。","更新","来自 Duvy 的消息","好的"]
}).forEach(([l, s]) => { if (T[l]) Object.assign(T[l], {upd_t:s[0], upd_m:s[1], upd_b:s[2], notice_t:s[3], notice_ok:s[4]}); });

let blocked = false;
function showForceUpdate(url){
  if (blocked) return; blocked = true;
  const old = document.getElementById("askbox"); if (old) old.remove();
  const box = el("div"), card = el("div","card"), go = el("button","",t("upd_b"));
  box.id = "askbox"; box.style.zIndex = 99999;
  card.append(el("b","",t("upd_t")), el("p","",t("upd_m")));
  go.onclick = ()=>{ if (url) native({cmd:"openurl", url}); };
  if (url) card.append(go);
  box.append(card); document.body.append(box);
}
function showNotice(id, body){
  if (document.getElementById("askbox")) return;
  const box = el("div"), card = el("div","card"), ok = el("button","",t("notice_ok"));
  box.id = "askbox";
  card.append(el("b","",t("notice_t")), el("p","",body));
  ok.onclick = ()=>{ box.remove(); try { localStorage.setItem("noticeSeen", String(id)); } catch(e){} };
  card.append(ok); box.append(card); document.body.append(box);
}
async function noticeCheck(){
  if (blocked) return;
  try {
    const cfg = await rpc("app_config"); if (!cfg) return;
    const st = deviceStatus(), ver = st && Number(st.version);
    if (ver && cfg.min_version > ver) return showForceUpdate(cfg.update_url);
    let seen = 0; try { seen = Number(localStorage.getItem("noticeSeen")) || 0; } catch(e){}
    if (session && cfg.notice && cfg.notice_id > seen) showNotice(cfg.notice_id, cfg.notice);
  } catch(e){}
}
setTimeout(noticeCheck, 2500);
setInterval(noticeCheck, 300000);
