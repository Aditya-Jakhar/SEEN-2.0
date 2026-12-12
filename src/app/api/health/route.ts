import { NextResponse } from "next/server";
import { getServerConfig } from "@/lib/config";
import { securityHeaders } from "@/lib/security";

export function GET() {
  const response = NextResponse.json({ status: "ok", service: "seen-web", aiConfigured: getServerConfig().geminiConfigured });
  securityHeaders().forEach((value, key) => response.headers.set(key, value));
  return response;
}
