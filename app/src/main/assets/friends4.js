// 0.34: الراديو والأغاني في وضع الأصدقاء (مجموعة أو دردشة خاصة)
Object.assign(T.ar, {fp_now:"شغّال الآن", fp_join:"انضم للاستماع", fp_stop_me:"إيقاف عندي فقط", fp_end_all:"إنهاء للجميع"});
Object.assign(T.en, {fp_now:"Playing now", fp_join:"Join and listen", fp_stop_me:"Stop for me only", fp_end_all:"End for everyone"});
window.__musicTo = null;
let fpPlaying = null;
const fpAsked = new Set(), fpDismissed = new Set((()=>{ try { return JSON.parse(localStorage.getItem("fpd") || "[]"); } catch(e){ return []; } })());
const fpStore = ()=>{ try { localStorage.setItem("fpd", JSON.stringify([...fpDismissed].slice(-50))); } catch(e){} };
const inFriends = ()=> typeof friendGroup !== "undefined" && !!friendGroup;

// طلب التشغيل يصير عبر دوال الأصدقاء، ثم نرجع للدردشة لنسمع وندردش
{
  const base = askPlay;
  askPlay = async function(kind, title, url){
    if (!inFriends()) return base(kind, title, url);
    try { await rpc("friend_ask_play", {p_to:window.__musicTo || null, p_kind:kind, p_title:(title || t(kind)).slice(0,120), p_url:url}); }
    catch(x){ throw new Error(typeof frErr === "function" ? frErr(x) : x.message); }
    showFriendChat(window.__musicTo || null);
    checkFriendPlays().catch(()=>{});
  };
  const sp = window.songPicked;
  window.songPicked = (id, title) => {
    if (inFriends()){ showFriendChat(window.__musicTo || null); askPlay("song", title, id).catch(fail); }
    else if (sp) sp(id, title);
  };
}

function startFriendPlayer(p){
  stopPlayer(); fpPlaying = p.id;
  const head = el("div","line"), stop = el("button","alt","⏹");
  stop.title = t("fp_stop_me");
  head.append(p.kind === "radio" ? radioTicker(p.title) : el("b","","🎵 " + p.title), stop);
  stop.onclick = ()=>{ fpDismissed.add(p.id); fpStore(); stopPlayer(); fpPlaying = null; rpc("friend_play_answer", {p_id:p.id, p_ok:false}).catch(()=>{}); };
  if (p.sender === session.uid){
    const end = el("button","alt","⛔"); end.title = t("fp_end_all");
    end.onclick = ()=>{ stopPlayer(); fpPlaying = null; rpc("friend_play_end", {p_id:p.id}).catch(fail); };
    head.append(end);
  }
  let media;
  if (p.kind === "radio"){ media = el("audio"); media.controls = false; media.hidden = true; media.autoplay = true; media.src = p.url; }
  else {
    media = el("iframe"); media.allow = "autoplay; encrypted-media"; media.referrerPolicy = "strict-origin-when-cross-origin";
    media.src = "https://www.youtube.com/embed/" + encodeURIComponent(p.url) + "?autoplay=1&playsinline=1&enablejsapi=1";
  }
  $("player").append(head, media); $("player").hidden = false;
}

async function checkFriendPlays(){
  if (!inFriends() || !session) return;
  const list = await rpc("friend_plays_now"); window.__fpList = list;
  if (fpPlaying && !list.some(p => p.id === fpPlaying && p.vote === true)){ stopPlayer(); fpPlaying = null; }
  const mine = [...list].reverse().find(p => p.vote === true && !fpDismissed.has(p.id));
  if (mine && fpPlaying !== mine.id) startFriendPlayer(mine);
  const ask = list.find(p => p.vote === null && p.sender !== session.uid && !fpAsked.has(p.id) && !fpDismissed.has(p.id));
  if (ask && !$("pop")){
    fpAsked.add(ask.id);
    const {pop, card} = popup();
    card.append(el("b","", friendName(ask.sender) + " " + t("wants_" + ask.kind)), el("div","", ask.title));
    for (const [label, cls, ok] of [[t("yes"), "", true], [t("no"), "alt", false]]){
      const b = el("button", cls, label);
      b.onclick = ()=>{ pop.remove(); if (!ok){ fpDismissed.add(ask.id); fpStore(); } rpc("friend_play_answer", {p_id:ask.id, p_ok:ok}).then(()=>checkFriendPlays()).catch(fail); };
      card.append(b);
    }
  }
}

// شاشة الموسيقى لغرفة معينة: المجموعة (withId فارغ) أو صديق
function showFriendMusic(withId){
  window.__musicTo = withId || null;
  showMusic(()=>showFriendChat(withId));
  rpc("friend_plays_now").then(list => {
    const page = document.querySelector(".page"); if (!page) return;
    const here = list.filter(p => withId ? ((p.scope_to === session.uid && p.sender === withId) || (p.scope_to === withId && p.sender === session.uid)) : p.scope_to === null);
    const p = here[here.length - 1]; if (!p) return;
    const card = el("div","card"); card.append(el("b","","▶ " + t("fp_now") + ": " + (p.kind === "radio" ? "📻 " : "🎵 ") + p.title + " · " + friendName(p.sender)));
    if (p.vote !== true){
      const j = el("button","",t("fp_join"));
      j.onclick = ()=>run(j, async()=>{ fpDismissed.delete(p.id); fpStore(); await rpc("friend_play_answer", {p_id:p.id, p_ok:true}); await checkFriendPlays(); showFriendChat(withId); });
      card.append(j);
    }
    if (p.sender === session.uid){
      const e = el("button","faded",t("fp_end_all"));
      e.onclick = ()=>run(e, async()=>{ await rpc("friend_play_end", {p_id:p.id}); stopPlayer(); fpPlaying = null; card.remove(); });
      card.append(e);
    }
    page.prepend(card);
  }).catch(()=>{});
}
