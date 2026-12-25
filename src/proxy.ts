import { NextResponse, type NextRequest } from "next/server";

// Refuse data-changing requests that come from another website.
export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (request.method !== "GET" && origin) {
    const host = request.headers.get("host");
    if (!URL.canParse(origin) || new URL(origin).host !== host) {
      return NextResponse.json({ error: "Blocked" }, { status: 403 });
    }
  }
  return NextResponse.next();
}

export const config = { matcher: "/api/:path*" };
