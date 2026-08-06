import { NextResponse } from "next/server";
import { logout } from "@/lib/services/auth.service";

export const runtime = "nodejs";

export async function POST() {
  await logout();
  return NextResponse.json({ ok: true });
}