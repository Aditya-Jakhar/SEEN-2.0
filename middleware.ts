import { NextResponse, type NextRequest } from "next/server";
import { securityHeaders } from "@/lib/security";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createSessionCookie, isValidSessionCookie, sessionCookieHeader, sessionCookieName } from "@/lib/security/session";

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const requestId = crypto.randomUUID();
  requestHeaders.set("x-seen-request-id", requestId);
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  if (isApi && request.method === "POST") {
    const origin = request.headers.get("origin");
    if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403, headers: { "X-Request-ID": requestId } });
  }
  if (isApi && request.method === "POST") {
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 27 * 1024 * 1024) return NextResponse.json({ error: "Request exceeds the maximum upload size." }, { status: 413, headers: { "Retry-After": "60", "X-Request-ID": requestId } });
    const limit = ["/api/analyze", "/api/ask", "/api/profiles", "/api/universe"].includes(request.nextUrl.pathname) ? 8 : 20;
    const rate = checkRateLimit(request, request.nextUrl.pathname, limit);
    if (!rate.allowed) return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter), "X-Request-ID": requestId } });
  }
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  securityHeaders().forEach((value, key) => response.headers.set(key, value));
  response.headers.set("X-Request-ID", requestId);
  response.headers.set("X-Request-Path", request.nextUrl.pathname);
  if (isApi) response.headers.set("Cache-Control", "no-store");
  if (!await isValidSessionCookie(request.cookies.get(sessionCookieName())?.value)) response.headers.append("Set-Cookie", sessionCookieHeader(await createSessionCookie()));
  return response;
}

export const config = { matcher: "/:path*" };
