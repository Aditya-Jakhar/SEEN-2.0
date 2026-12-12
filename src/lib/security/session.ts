const COOKIE_NAME = "seen_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function secret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) return configured;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is required in production.");
  return "development-only-seen-session-secret";
}

function base64Url(bytes: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64Url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

async function validSignature(value: string, signature: string): Promise<boolean> {
  const expected = await sign(value);
  if (expected.length !== signature.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) difference |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return difference === 0;
}

export async function createSessionCookie(): Promise<string> {
  const value = `${crypto.randomUUID()}.${Date.now()}`;
  return `${value}.${await sign(value)}`;
}

export async function isValidSessionCookie(cookie: string | undefined): Promise<boolean> {
  if (!cookie) return false;
  const [sessionId, createdAt, signature] = cookie.split(".");
  if (!sessionId || !createdAt || !signature || !/^\d+$/.test(createdAt)) return false;
  if (Date.now() - Number(createdAt) > MAX_AGE_SECONDS * 1000) return false;
  return validSignature(`${sessionId}.${createdAt}`, signature);
}

export function sessionCookieHeader(value: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${value}; Path=/; Max-Age=${MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax${secure}`;
}

export function sessionCookieName(): string { return COOKIE_NAME; }
