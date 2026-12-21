// دالة طرفية: تستقبل طلباً من قاعدة البيانات وترسل إشعار FCM (بيانات فقط) لأجهزة المستلمين.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const sa = JSON.parse(Deno.env.get("FCM_SERVICE_ACCOUNT") || "{}");

const b64 = (b: ArrayBuffer | string) => {
  const s = typeof b === "string" ? new TextEncoder().encode(b) : new Uint8Array(b);
  let x = ""; s.forEach((c) => x += String.fromCharCode(c));
  return btoa(x).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function accessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64(JSON.stringify({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3300,
  }));
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + claim));
  const jwt = head + "." + claim + "." + b64(sig);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + jwt,
  });
  const j = await r.json();
  if (!j.access_token) throw new Error("oauth " + JSON.stringify(j));
  return j.access_token;
}

Deno.serve(async (req) => {
  const { data: cfg } = await db.from("push_config").select("v").eq("k", "secret").single();
  if (!cfg || req.headers.get("x-push-secret") !== cfg.v) return new Response("no", { status: 401 });
  if (!sa.private_key) return new Response("no key", { status: 500 });
  const p = await req.json();
  const to: string[] = Array.isArray(p.to) ? p.to.slice(0, 50) : [];
  if (!p.t || !p.sender || !to.length) return new Response("bad", { status: 400 });
  const { data: who } = await db.from("profiles").select("name").eq("id", p.sender).single();
  const { data: toks } = await db.from("push_tokens").select("token").in("user_id", to);
  if (!toks?.length) return new Response("none");
  const at = await accessToken();
  let sent = 0;
  await Promise.all(toks.map(async ({ token }) => {
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" },
      body: JSON.stringify({ message: { token, android: { priority: "HIGH" },
        data: { t: String(p.t), n: who?.name || "", a: p.alert ? "1" : (p.t === "nudge" ? "2" : "0"), s: String(p.sender), p: p.priv ? "1" : "0" } } }),
    });
    if (r.ok) sent++;
    else if (r.status === 404 || r.status === 400) {
      const e = await r.text();
      if (e.includes("UNREGISTERED") || e.includes("NOT_FOUND")) await db.from("push_tokens").delete().eq("token", token);
    }
  }));
  return new Response(JSON.stringify({ sent }));
});
