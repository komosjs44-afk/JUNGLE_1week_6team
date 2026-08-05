import { NextResponse } from "next/server";
import { getServerUser } from "@/lib/services/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await getServerUser();
  return NextResponse.json({ user });
}