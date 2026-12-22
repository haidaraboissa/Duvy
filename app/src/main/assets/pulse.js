/* Transparent poll gating: background reads are answered from cache while a
   single cheap couple_pulse() says nothing changed. Falls back to the network. */
(function(){
  const rawApi = window.api || api;
  const TOPICS = [
    [/^\/rest\/v1\/nudges\?.*seen_at=is\.null/, "nudges"],
    [/^\/rest\/v1\/touches\?.*seen_at=is\.null/, "touches"],
    [/^\/rest\/v1\/future_letters\?.*seen_at=is\.null/, "letters"],
    [/^\/rest\/v1\/plays\?.*order=id\.desc&limit=1$/, "plays"],
    [/^\/rest\/v1\/drawings\?.*seen_at=is\.null/, "drawings"],
    [/^\/rest\/v1\/gifts\?.*recipient=eq\./, "gifts"],
    [/^\/rest\/v1\/upsets\?/, "upsets"],
    [/^\/rest\/v1\/occasions\?.*remind_at=lte/, "occasions"],
    [/^\/rest\/v1\/messages\?select=id,body&.*sender=neq\..*limit=1$/, "messages"]
  ];
  const MAX_AGE = 60000, PULSE_AGE = 4000;
  let pulse = null, pulseAt = 0, inflight = null, off = false, stale = 0;
  const cache = {}; // url -> {tok, at, data}
  const topicOf = p => { for (const [re,t] of TOPICS) if (re.test(p)) return t; return null; };
  function getPulse(){
    if (Date.now() - pulseAt < PULSE_AGE) return Promise.resolve(pulse);
    if (!inflight) inflight = rawApi("/rest/v1/rpc/couple_pulse", {json:{}}).then(r => { pulse = r; pulseAt = Date.now(); return r; })
      .catch(() => { pulse = null; pulseAt = Date.now(); return null; })
      .finally(() => { inflight = null; });
    return inflight;
  }
  const clone = d => d == null ? d : JSON.parse(JSON.stringify(d));
  window.__pulse = getPulse;
  window.api = api = async function(path, opt, retry){
    const method = ((opt && opt.method) || ((opt && (opt.json !== undefined || opt.body)) ? "POST" : "GET")).toUpperCase();
    if (method !== "GET") {
      if (!/rpc\/(couple_pulse|heartbeat|partner_typing|game_news|friend_games|plus_info|app_config|couple_stats|my_couple|my_friends|has_plus|list_reactions|daily_state|jar_state|jar_history)\b/.test(path)) { stale = Date.now(); for (const k in cache) delete cache[k]; pulseAt = 0; }
      return rawApi(path, opt, retry);
    }
    const topic = !off && typeof couple !== "undefined" && couple ? topicOf(path) : null;
    if (!topic) return rawApi(path, opt, retry);
    const p = await getPulse();
    const tok = p && p[topic] != null ? String(p[topic]) : null;
    const key = path.replace(/remind_at=lte\.[^&]*/, "r"), c = cache[key];
    if (tok !== null && c && c.tok === tok && Date.now() - c.at < MAX_AGE) return clone(c.data);
    const data = await rawApi(path, opt, retry);
    if (tok !== null) cache[key] = {tok, at: Date.now(), data: clone(data)};
    return data;
  };
})();
