// فحص مؤقت: هل مفتاح Cloudflare Workers AI ورقم الحساب صحيحان؟ لا يطبع القيم أبداً، يرجع نتائج فقط.
Deno.serve(async () => {
  const acc = (Deno.env.get("CF_ACCOUNT_ID") || "");
  const tok = (Deno.env.get("CF_AI_TOKEN") || "");
  const out: Record<string, unknown> = {
    account_len: acc.length, account_hex32: /^[0-9a-f]{32}$/.test(acc), account_has_space: acc !== acc.trim(),
    token_len: tok.length, token_has_space: tok !== tok.trim(),
  };
  if (!acc || !tok) return Response.json({ ...out, error: "missing secret" });
  try {
    const v = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc.trim()}/tokens/verify`, { headers: { Authorization: "Bearer " + tok.trim() } });
    const vj = await v.json(); out.token_status = vj?.result?.status ?? "invalid"; out.verify_http = v.status;
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc.trim()}/ai/run/@cf/meta/llama-3.1-8b-instruct`, {
      method: "POST", headers: { Authorization: "Bearer " + tok.trim(), "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "user", content: "اقترح نشاطاً رومانسياً بسيطاً لزوجين بجملة وحدة بالعربية." }], max_tokens: 80 }),
    });
    const j = await r.json(); out.ai_http = r.status; out.ai_ok = !!j?.success; out.ai_sample = j?.result?.response ?? null;
    if (!j?.success) out.ai_errors = (j?.errors || []).map((e: any) => e.message);
  } catch (e) { out.error = String(e).slice(0, 120); }
  return Response.json(out);
});
