// Signed, self-contained tokens for the Claude connector (no table needed).
// Each token is base64url(JSON payload) + "." + base64url(HMAC-SHA256 signature).
// The key is derived from MCP_SIGNING_SECRET, or else the service role key, so it never leaves the server.

const te = new TextEncoder();

export const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const unb64url = (s: string) => {
  const p = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(p + "===".slice((p.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};

export const now = () => Math.floor(Date.now() / 1000);
export const randomId = (bytes = 12) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));
export const sha256 = async (s: string) => b64url(await crypto.subtle.digest("SHA-256", te.encode(s)));

let keyPromise: Promise<CryptoKey> | undefined;
const key = () =>
  (keyPromise ??= (async () => {
    const secret = Deno.env.get("MCP_SIGNING_SECRET") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!secret) throw new Error("The connector has no signing secret");
    const raw = await crypto.subtle.digest("SHA-256", te.encode(`superoutine-mcp-v1|${secret}`));
    return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  })());

export async function seal(payload: Record<string, unknown>) {
  const body = b64url(te.encode(JSON.stringify(payload)));
  const sig = b64url(await crypto.subtle.sign("HMAC", await key(), te.encode(body)));
  return `${body}.${sig}`;
}

/** Returns the payload when the signature, kind and expiry all check out, otherwise null. */
export async function unseal<T extends { k: string; exp?: number }>(token: unknown, kind: string): Promise<T | null> {
  if (typeof token !== "string" || token.length > 6000) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), unb64url(parts[1]), te.encode(parts[0]));
    if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(unb64url(parts[0])));
    if (!p || p.k !== kind) return null;
    if (typeof p.exp === "number" && p.exp < now()) return null;
    return p as T;
  } catch {
    return null;
  }
}

/** A keyed hash of a label, used for client secrets that can be re-derived instead of stored. */
export async function mac(label: string) {
  return b64url(await crypto.subtle.sign("HMAC", await key(), te.encode(label)));
}

export const safeEqual = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};
