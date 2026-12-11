// SV Screens – Saathi AI bridge (Cloudflare Worker, free plan)
// Paste this whole file in Cloudflare → Workers → your worker → Edit code → Deploy.
// Then Settings → Variables and Secrets → add SECRET named ANTHROPIC_API_KEY (paste your key there yourself).
// Only people logged in to the SV Screens app (Firebase project sv-screens-field) can use it.
const PROJECT = "sv-screens-field";
const ORIGINS = ["https://006sagarsingh-code.github.io", "http://localhost", "http://127.0.0.1"];
const MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 700;
const DAILY_LIMIT = 120; // questions per person per day (memory-only, resets when the worker restarts)
const used = new Map();

let JWKS = null, JWKS_AT = 0;
async function keys() {
  if (JWKS && Date.now() - JWKS_AT < 3600e3) return JWKS;
  const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  JWKS = (await r.json()).keys; JWKS_AT = Date.now(); return JWKS;
}
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), c => c.charCodeAt(0));
async function verify(tok) {
  const [h, p, s] = String(tok || "").split(".");
  if (!s) throw new Error("no token");
  const head = JSON.parse(new TextDecoder().decode(b64u(h))), pay = JSON.parse(new TextDecoder().decode(b64u(p)));
  const now = Math.floor(Date.now() / 1000);
  if (pay.aud !== PROJECT || pay.iss !== "https://securetoken.google.com/" + PROJECT || pay.exp < now || !pay.sub) throw new Error("bad token");
  const jwk = (await keys()).find(k => k.kid === head.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), new TextEncoder().encode(h + "." + p));
  if (!ok) throw new Error("bad signature");
  return pay;
}
const cors = o => ({ "Access-Control-Allow-Origin": ORIGINS.some(x => (o || "").startsWith(x)) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization,content-type", "Access-Control-Allow-Methods": "POST,OPTIONS", "Content-Type": "application/json" });

export default {
  async fetch(req, env) {
    const o = req.headers.get("origin");
    if (req.method === "OPTIONS") return new Response("", { headers: cors(o) });
    if (req.method !== "POST") return new Response(JSON.stringify({ ok: true, saathi: "ready" }), { headers: cors(o) });
    try {
      const user = await verify((req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
      const day = new Date().toISOString().slice(0, 10), k = day + user.sub, n = (used.get(k) || 0) + 1;
      if (n > DAILY_LIMIT) return new Response(JSON.stringify({ error: "Aaj ki limit poori ho gayi – kal phir poochho." }), { status: 429, headers: cors(o) });
      used.set(k, n);
      const body = await req.json();
      const msgs = (body.messages || []).slice(-12).map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content || "").slice(0, 4000) }));
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: env.MODEL || MODEL, max_tokens: MAX_TOKENS, system: String(body.system || "").slice(0, 30000), messages: msgs })
      });
      const j = await r.json();
      if (!r.ok) return new Response(JSON.stringify({ error: (j.error && j.error.message) || "AI error" }), { status: 502, headers: cors(o) });
      return new Response(JSON.stringify({ text: (j.content || []).filter(c => c.type === "text").map(c => c.text).join("\n") }), { headers: cors(o) });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e.message || e) }), { status: 401, headers: cors(o) });
    }
  }
};
