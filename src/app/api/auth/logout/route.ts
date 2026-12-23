import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  await destroySession();
  return NextResponse.json({ success: true });
}
