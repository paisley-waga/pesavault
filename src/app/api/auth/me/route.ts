import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const user = await getSessionUser();
  return user
    ? NextResponse.json({ user })
    : NextResponse.json({ error: "Not logged in" }, { status: 401 });
}
