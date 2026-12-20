// Verifies a Google Play subscription purchase and grants Duvy+ to the buyer.
// Secrets needed: GOOGLE_SA_JSON (Play service-account JSON). SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY are provided by Supabase.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const PKG = "com.duvy.app";
const PLANS: Record<string, string> = { duvy_plus_couple: "couple", duvy_plus_friends: "group" };
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

const b64u = (b: ArrayBuffer | string) => {
  const bytes = typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b);
  let s = ""; bytes.forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function googleToken(): Promise<string> {
  const sa = JSON.parse(Deno.env.get("GOOGLE_SA_JSON") ?? "{}");
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3000 }));
  const pem = String(sa.private_key).replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + body));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: head + "." + body + "." + b64u(sig) }),
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("google_auth");
  return j.access_token;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const authed = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: u } = await authed.auth.getUser();
    if (!u?.user) return json({ ok: false, error: "auth" }, 401);

    const { sku, token } = await req.json();
    const plan = PLANS[sku];
    if (!plan || typeof token !== "string" || token.length < 10) return json({ ok: false, error: "bad_request" }, 400);

    const gt = await googleToken();
    const r = await fetch(`https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`, { headers: { Authorization: "Bearer " + gt } });
    if (!r.ok) return json({ ok: false, error: "google_" + r.status }, 400);
    const p = await r.json();

    const state: string = p.subscriptionState ?? "";
    const line = (p.lineItems ?? []).find((l: any) => l.productId === sku);
    const expiry = line?.expiryTime ? new Date(line.expiryTime) : null;
    const owner = p.externalAccountIdentifiers?.obfuscatedExternalAccountId;
    const good = ["SUBSCRIPTION_STATE_ACTIVE", "SUBSCRIPTION_STATE_IN_GRACE_PERIOD", "SUBSCRIPTION_STATE_CANCELED"].includes(state);
    if (!line || !expiry || expiry.getTime() <= Date.now() || !good) return json({ ok: false, error: "not_active" }, 400);
    if (owner !== u.user.id) return json({ ok: false, error: "wrong_account" }, 403);

    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: cur } = await admin.from("plus_grants").select("until").eq("user_id", u.user.id).eq("plan", plan).maybeSingle();
    if (cur && cur.until === null) return json({ ok: true, plan, until: null }); // permanent admin grant stays
    let until = expiry;
    if (cur?.until && new Date(cur.until) > until) until = new Date(cur.until);
    const { error } = await admin.from("plus_grants").upsert({ user_id: u.user.id, plan, until: until.toISOString() }, { onConflict: "user_id,plan" });
    if (error) return json({ ok: false, error: "db" }, 500);
    return json({ ok: true, plan, until: until.toISOString() });
  } catch (e) {
    return json({ ok: false, error: String(e).slice(0, 80) }, 500);
  }
});
