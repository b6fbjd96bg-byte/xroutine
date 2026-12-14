// Superoutine MCP server: lets Claude read and update a user's habits, tasks and routines.
//
// Endpoints, all under <SUPABASE_URL>/functions/v1/mcp:
//   POST /                                   MCP (Streamable HTTP, JSON responses, stateless)
//   GET  /.well-known/oauth-protected-resource   where to sign in (RFC 9728)
//   GET  /.well-known/oauth-authorization-server  sign-in metadata (RFC 8414), also served as openid-configuration
//   POST /register                           dynamic client registration (RFC 7591)
//   GET  /authorize                          sends the user to <SITE_URL>/connect/claude to approve
//   POST /token                              authorization code + PKCE, refresh tokens
//   POST /approve, GET /status, POST /disconnect   called by the site with the user's own session
//
// Codes and tokens are signed and self-contained (crypto.ts). Per-user state (used codes, connected apps,
// a "revoked before" time) lives in the user's app_metadata, which only the service role can write.
import { createClient, type User } from "https://esm.sh/@supabase/supabase-js@2";
import { mac, now, randomId, safeEqual, seal, sha256, unseal } from "./crypto.ts";
import { INSTRUCTIONS, Oops, PROMPTS, TOOLS } from "./tools.ts";

// Who may use the connector. It is free for everyone for now; when it joins a plan,
// switch to "paid_or_trial" or "paid" here. Nothing else needs to change.
const ACCESS: "everyone" | "paid_or_trial" | "paid" = "everyone";
const TRIAL_DAYS = 21; // keep in sync with src/lib/plans.ts

const ACCESS_TTL = 60 * 60 * 24; // 1 day
const REFRESH_TTL = 60 * 60 * 24 * 180; // 180 days
const CODE_TTL = 60 * 10;
const SCOPE = "superoutine";
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const env = (k: string) => Deno.env.get(k) || "";
const BASE = (env("MCP_PUBLIC_BASE") || env("SUPABASE_URL")).replace(/\/+$/, "");
export const FN = `${BASE}/functions/v1/mcp`;
const SITE = (env("SITE_URL") || "https://superoutine.in").replace(/\/+$/, "");
const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type, accept, mcp-protocol-version, mcp-session-id, last-event-id, x-client-info, apikey",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", ...extra } });
const NO_STORE = { "Cache-Control": "no-store", Pragma: "no-cache" };
const oauthError = (status: number, error: string, description?: string) => json({ error, error_description: description }, status, NO_STORE);

// ---------- Users ----------

type McpMeta = { revoked: number; codes: string[]; apps: { id: string; name: string; at: number }[] };
const metaOf = (u: User): McpMeta => {
  const m = (u.app_metadata?.mcp || {}) as Partial<McpMeta>;
  return { revoked: Number(m.revoked) || 0, codes: Array.isArray(m.codes) ? m.codes : [], apps: Array.isArray(m.apps) ? m.apps : [] };
};
const saveMeta = async (uid: string, m: McpMeta) => {
  const { error } = await admin.auth.admin.updateUserById(uid, { app_metadata: { mcp: m } });
  if (error) throw error;
};

const cache = new Map<string, { at: number; user: User }>();
async function liveUser(uid: string, cached = false): Promise<User | null> {
  const hit = cache.get(uid);
  if (cached && hit && Date.now() - hit.at < 30_000) return hit.user;
  const { data, error } = await admin.auth.admin.getUserById(uid);
  const user = error ? null : data.user;
  if (!user || (user.banned_until && new Date(user.banned_until).getTime() > Date.now())) {
    cache.delete(uid);
    return null;
  }
  cache.set(uid, { at: Date.now(), user });
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  return user;
}

/** The signed-in user on the site, from their own Supabase session token. */
async function siteUser(req: Request) {
  const jwt = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") || "")?.[1];
  if (!jwt) return null;
  const { data, error } = await admin.auth.getUser(jwt);
  return error ? null : data.user;
}

async function accessProblem(user: User): Promise<string | null> {
  if (ACCESS === "everyone") return null;
  const { data } = await admin.from("user_subscriptions").select("tier,premium_until").eq("user_id", user.id).maybeSingle();
  const paid = data?.tier === "premium" && (!data.premium_until || new Date(data.premium_until).getTime() > Date.now());
  if (paid) return null;
  const inTrial = new Date(user.created_at).getTime() + TRIAL_DAYS * 864e5 > Date.now();
  if (ACCESS === "paid_or_trial" && inTrial) return null;
  return `Using Superoutine in Claude is part of Superoutine Pro. Upgrade at ${SITE}/pricing`;
}

// ---------- Clients and redirects ----------

type Client = { k: "cl"; n: string; r: string[]; m: "none" | "client_secret_post" | "client_secret_basic"; iat: number };
type Code = { k: "ac"; u: string; c: string; r: string; cc: string; j: string; exp: number };
type Tok = { k: "at" | "rt"; u: string; c: string; iat: number; exp: number };

const isLoopback = (u: URL) => u.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
function okRedirect(s: unknown) {
  if (typeof s !== "string" || s.length > 500) return false;
  try {
    const u = new URL(s);
    if (u.hash) return false;
    if (u.protocol === "https:" || isLoopback(u)) return true;
    if (/^(http|javascript|data|file|vbscript|about|blob|ftp|ws|wss):$/.test(u.protocol)) return false;
    return /^[a-z][a-z0-9+.-]*:$/.test(u.protocol); // native app schemes
  } catch {
    return false;
  }
}
function redirectAllowed(client: Client, uri: unknown): uri is string {
  if (typeof uri !== "string" || !uri) return false;
  if (client.r.includes(uri)) return true;
  // RFC 8252: a loopback redirect may come back on any port
  try {
    const u = new URL(uri);
    if (!isLoopback(u)) return false;
    return client.r.some((r) => {
      try {
        const x = new URL(r);
        return isLoopback(x) && x.hostname === u.hostname && x.pathname === u.pathname;
      } catch {
        return false;
      }
    });
  } catch {
    return false;
  }
}
const withParams = (uri: string, params: Record<string, string | null | undefined>) => {
  const u = new URL(uri);
  for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
  return u.toString();
};

function page(status: number, title: string, body: string) {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<body style="font-family:system-ui,sans-serif;background:#f6f4ee;color:#1b1a17;display:grid;place-items:center;min-height:100vh;margin:0">
<main style="max-width:420px;padding:32px;background:#fff;border-radius:16px;box-shadow:0 10px 30px -15px rgba(0,0,0,.25)">
<h1 style="font-size:20px;margin:0 0 8px">${esc(title)}</h1><p style="margin:0;color:#5c594f;line-height:1.5">${esc(body)}</p>
<p style="margin:20px 0 0"><a href="${esc(SITE)}" style="color:#1c7d50">Go to Superoutine</a></p></main></body>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

// ---------- Metadata ----------

const resourceMetadata = () => ({
  resource: FN,
  authorization_servers: [FN],
  scopes_supported: [SCOPE],
  bearer_methods_supported: ["header"],
  resource_name: "Superoutine",
  resource_documentation: `${SITE}/claude`,
});

const serverMetadata = () => ({
  issuer: FN,
  authorization_endpoint: `${FN}/authorize`,
  token_endpoint: `${FN}/token`,
  registration_endpoint: `${FN}/register`,
  revocation_endpoint: `${FN}/revoke`,
  scopes_supported: [SCOPE],
  response_types_supported: ["code"],
  response_modes_supported: ["query"],
  grant_types_supported: ["authorization_code", "refresh_token"],
  token_endpoint_auth_methods_supported: ["none", "client_secret_post", "client_secret_basic"],
  revocation_endpoint_auth_methods_supported: ["none"],
  code_challenge_methods_supported: ["S256"],
  service_documentation: `${SITE}/claude`,
  // Discovery documents served as openid-configuration must carry these; no ID tokens are issued.
  jwks_uri: `${FN}/jwks`,
  subject_types_supported: ["public"],
  id_token_signing_alg_values_supported: ["RS256"],
});

// ---------- OAuth ----------

async function register(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const uris = b?.redirect_uris;
  if (!Array.isArray(uris) || !uris.length || uris.length > 10 || !uris.every(okRedirect)) {
    return oauthError(400, "invalid_redirect_uri", "redirect_uris must be https or loopback URLs");
  }
  const asked = String(b?.token_endpoint_auth_method || "none");
  const m: Client["m"] = asked === "client_secret_post" || asked === "client_secret_basic" ? asked : "none";
  const n = [...String(b?.client_name || "Claude")].filter((c) => c.charCodeAt(0) >= 32).join("").trim().slice(0, 80) || "Claude";
  const iat = now();
  const client_id = await seal({ k: "cl", n, r: uris, m, iat });
  const out: Record<string, unknown> = {
    client_id,
    client_id_issued_at: iat,
    client_name: n,
    redirect_uris: uris,
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: m,
    scope: SCOPE,
  };
  if (m !== "none") Object.assign(out, { client_secret: await mac(`secret|${client_id}`), client_secret_expires_at: 0 });
  return json(out, 201, NO_STORE);
}

async function authorize(url: URL) {
  const q = url.searchParams;
  const clientId = q.get("client_id") || "";
  const client = await unseal<Client>(clientId, "cl");
  if (!client) return page(400, "This app isn't registered", "Remove the Superoutine connector in Claude and add it again.");
  const redirect = q.get("redirect_uri") || (client.r.length === 1 ? client.r[0] : "");
  if (!redirectAllowed(client, redirect)) return page(400, "This return address isn't allowed", "Remove the Superoutine connector in Claude and add it again.");
  const state = q.get("state");
  if (q.get("response_type") !== "code") return Response.redirect(withParams(redirect, { error: "unsupported_response_type", state }), 302);
  const challenge = q.get("code_challenge");
  if (!challenge || q.get("code_challenge_method") !== "S256") {
    return Response.redirect(withParams(redirect, { error: "invalid_request", error_description: "PKCE with S256 is required", state }), 302);
  }
  const next = withParams(`${SITE}/connect/claude`, { client_id: clientId, redirect_uri: redirect, code_challenge: challenge, state });
  return Response.redirect(next, 302);
}

async function approve(req: Request) {
  const user = await siteUser(req);
  if (!user) return json({ error: "Please sign in again." }, 401);
  const b = (await req.json().catch(() => ({}))) as Record<string, string>;
  const client = await unseal<Client>(b.client_id, "cl");
  if (!client || !redirectAllowed(client, b.redirect_uri)) return json({ error: "This connection request isn't valid. Start again from Claude." }, 400);
  if (b.decision !== "allow") return json({ redirect: withParams(b.redirect_uri, { error: "access_denied", state: b.state }) });
  if (!b.code_challenge) return json({ error: "This connection request isn't valid. Start again from Claude." }, 400);
  const problem = await accessProblem(user);
  if (problem) return json({ error: problem }, 403);
  const code = await seal({ k: "ac", u: user.id, c: await sha256(b.client_id), r: b.redirect_uri, cc: b.code_challenge, j: randomId(9), exp: now() + CODE_TTL });
  return json({ redirect: withParams(b.redirect_uri, { code, state: b.state }), app: client.n });
}

async function issue(uid: string, clientHash: string) {
  const t = now();
  return {
    access_token: await seal({ k: "at", u: uid, c: clientHash, iat: t, exp: t + ACCESS_TTL, j: randomId(6) }),
    token_type: "Bearer",
    expires_in: ACCESS_TTL,
    refresh_token: await seal({ k: "rt", u: uid, c: clientHash, iat: t, exp: t + REFRESH_TTL, j: randomId(6) }),
    scope: SCOPE,
  };
}

async function readForm(req: Request) {
  const type = req.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    return new URLSearchParams(Object.entries(b).map(([k, v]) => [k, String(v)]));
  }
  return new URLSearchParams(await req.text());
}

async function token(req: Request) {
  const form = await readForm(req);
  let clientId = form.get("client_id") || "";
  let secret = form.get("client_secret") || "";
  const basic = /^Basic\s+(.+)$/i.exec(req.headers.get("authorization") || "")?.[1];
  if (basic) {
    try {
      const [id, sec = ""] = atob(basic).split(":");
      clientId ||= decodeURIComponent(id);
      secret ||= decodeURIComponent(sec);
    } catch {
      return oauthError(401, "invalid_client");
    }
  }
  const client = await unseal<Client>(clientId, "cl");
  if (!client) return oauthError(401, "invalid_client", "Unknown client. Remove the connector and add it again.");
  if (client.m !== "none" && !safeEqual(secret, await mac(`secret|${clientId}`))) return oauthError(401, "invalid_client");
  const clientHash = await sha256(clientId);
  const grant = form.get("grant_type");

  if (grant === "authorization_code") {
    const code = await unseal<Code>(form.get("code"), "ac");
    if (!code || code.c !== clientHash) return oauthError(400, "invalid_grant", "The code is invalid or has expired");
    const redirect = form.get("redirect_uri");
    if (redirect && redirect !== code.r) return oauthError(400, "invalid_grant", "redirect_uri does not match");
    const verifier = form.get("code_verifier") || "";
    if (!verifier || (await sha256(verifier)) !== code.cc) return oauthError(400, "invalid_grant", "PKCE check failed");
    const user = await liveUser(code.u);
    if (!user) return oauthError(400, "invalid_grant", "The account is not available");
    const meta = metaOf(user);
    if (meta.codes.includes(code.j)) return oauthError(400, "invalid_grant", "The code was already used");
    const id = clientHash.slice(0, 12);
    await saveMeta(user.id, {
      revoked: meta.revoked,
      codes: [code.j, ...meta.codes].slice(0, 10),
      apps: [{ id, name: client.n, at: now() }, ...meta.apps.filter((a) => a.id !== id)].slice(0, 5),
    });
    cache.delete(user.id);
    return json(await issue(user.id, clientHash), 200, NO_STORE);
  }

  if (grant === "refresh_token") {
    const rt = await unseal<Tok>(form.get("refresh_token"), "rt");
    if (!rt || rt.c !== clientHash) return oauthError(400, "invalid_grant", "The refresh token is invalid or has expired");
    const user = await liveUser(rt.u);
    if (!user || metaOf(user).revoked >= rt.iat) return oauthError(400, "invalid_grant", "This connection was disconnected");
    return json(await issue(user.id, clientHash), 200, NO_STORE);
  }

  return oauthError(400, "unsupported_grant_type");
}

// ---------- The site's own calls (signed in with the user's Supabase session) ----------

async function status(req: Request) {
  const user = await siteUser(req);
  if (!user) return json({ resource: FN, signed_in: false });
  const m = metaOf(user);
  return json({ resource: FN, signed_in: true, apps: m.apps.filter((a) => a.at > m.revoked) });
}

async function disconnect(req: Request) {
  const user = await siteUser(req);
  if (!user) return json({ error: "Please sign in again." }, 401);
  const m = metaOf(user);
  await saveMeta(user.id, { revoked: now(), codes: m.codes, apps: [] });
  cache.delete(user.id);
  return json({ ok: true });
}

// ---------- MCP ----------

type Msg = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

function unauthorized(hadToken: boolean) {
  const challenge = `Bearer resource_metadata="${FN}/.well-known/oauth-protected-resource", scope="${SCOPE}"` + (hadToken ? `, error="invalid_token"` : "");
  return json(
    { error: hadToken ? "invalid_token" : "unauthorized", error_description: "Connect your Superoutine account to continue" },
    401,
    { "WWW-Authenticate": challenge }
  );
}

async function handle(m: Msg, ctx: { db: typeof admin; uid: string; user: User }): Promise<object | null> {
  if (!m || typeof m !== "object" || m.jsonrpc !== "2.0") return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } };
  if (typeof m.method !== "string") return null; // a response to us; nothing to do
  const notification = m.id === undefined || m.id === null;
  const reply = (result: unknown) => (notification ? null : { jsonrpc: "2.0", id: m.id, result });
  const fail = (code: number, message: string) => (notification ? null : { jsonrpc: "2.0", id: m.id, error: { code, message } });
  const p = m.params || {};

  switch (m.method) {
    case "initialize": {
      const asked = String(p.protocolVersion || "");
      return reply({
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
        serverInfo: { name: "superoutine", title: "Superoutine", version: "1.0.0", websiteUrl: SITE },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS.map(({ run: _run, ...t }) => t) });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === p.name);
      if (!tool) return fail(-32602, `Unknown tool: ${String(p.name)}`);
      try {
        const result = await tool.run((p.arguments as Record<string, unknown>) || {}, ctx);
        return reply({ content: [{ type: "text", text: JSON.stringify(result) }] });
      } catch (e) {
        if (!(e instanceof Oops)) console.error(`mcp tool ${tool.name} failed`, e);
        const message = e instanceof Oops ? e.message : "Superoutine couldn't do that right now. Try again in a moment.";
        return reply({ content: [{ type: "text", text: message }], isError: true });
      }
    }
    case "prompts/list":
      return reply({ prompts: PROMPTS.map(({ build: _build, ...pr }) => pr) });
    case "prompts/get": {
      const pr = PROMPTS.find((x) => x.name === p.name);
      if (!pr) return fail(-32602, `Unknown prompt: ${String(p.name)}`);
      const args = Object.fromEntries(Object.entries((p.arguments as Record<string, unknown>) || {}).map(([k, v]) => [k, String(v ?? "").slice(0, 300)]));
      return reply({ description: pr.description, messages: [{ role: "user", content: { type: "text", text: pr.build(args) } }] });
    }
    default:
      return fail(-32601, `Method not found: ${m.method}`);
  }
}

async function mcp(req: Request) {
  const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.get("authorization") || "")?.[1];
  if (!bearer) return unauthorized(false);
  const tok = await unseal<Tok>(bearer, "at");
  const user = tok ? await liveUser(tok.u, true) : null;
  if (!tok || !user || metaOf(user).revoked >= tok.iat) return unauthorized(true);
  const problem = await accessProblem(user);
  if (problem) return json({ jsonrpc: "2.0", id: null, error: { code: -32001, message: problem } }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
  }
  const ctx = { db: admin, uid: user.id, user };
  const batch = Array.isArray(body);
  const msgs = (batch ? body : [body]) as Msg[];
  if (!msgs.length) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Empty batch" } }, 400);
  const out = (await Promise.all(msgs.map((m) => handle(m, ctx)))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202, headers: CORS });
  return json(batch ? out : out[0]);
}

// ---------- Router ----------

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  const url = new URL(req.url);
  const at = url.pathname.indexOf("/mcp");
  const path = (at >= 0 ? url.pathname.slice(at + 4) : url.pathname).replace(/\/+$/, "") || "/";
  try {
    if (req.method === "GET") {
      if (path.startsWith("/.well-known/oauth-protected-resource")) return json(resourceMetadata());
      if (path.startsWith("/.well-known/oauth-authorization-server") || path.startsWith("/.well-known/openid-configuration")) return json(serverMetadata());
      if (path === "/jwks") return json({ keys: [] });
      if (path === "/authorize") return await authorize(url);
      if (path === "/status") return await status(req);
      if (path === "/") return json({ error: "Use POST. This is the Superoutine MCP server; add it in Claude as a custom connector." }, 405, { Allow: "POST" });
    }
    if (req.method === "POST") {
      if (path === "/") return await mcp(req);
      if (path === "/register") return await register(req);
      if (path === "/token") return await token(req);
      if (path === "/revoke") return new Response(null, { status: 200, headers: CORS }); // tokens expire; use /disconnect to cut access
      if (path === "/approve") return await approve(req);
      if (path === "/disconnect") return await disconnect(req);
    }
    if (req.method === "DELETE" && path === "/") return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST" } });
    return json({ error: "Not found" }, 404);
  } catch (e) {
    console.error("mcp error", e);
    return json({ error: "server_error" }, 500);
  }
}
