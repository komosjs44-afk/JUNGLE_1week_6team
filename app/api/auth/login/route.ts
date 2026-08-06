import { NextResponse } from "next/server";
import { login } from "@/lib/services/auth.service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  try {
    const user = await login(body.email ?? "", body.password ?? "");
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "로그인에 실패했습니다." },
      { status: 401 },
    );
  }
}