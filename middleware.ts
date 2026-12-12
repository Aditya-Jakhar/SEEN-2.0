import { NextResponse, type NextRequest } from "next/server";
import { securityHeaders } from "@/lib/security";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  securityHeaders().forEach((value, key) => response.headers.set(key, value));
  response.headers.set("X-Request-Path", request.nextUrl.pathname);
  return response;
}

export const config = { matcher: "/:path*" };
