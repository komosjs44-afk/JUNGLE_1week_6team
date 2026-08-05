import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signup } from "@/lib/services/auth.service";
import { SESSION_COOKIE } from "@/lib/services/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: {
    name?: string;
    email?: string;
    password?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  try {
    const user = signup({
      name: body.name ?? "",
      email: body.email ?? "",
      password: body.password ?? "",
    });
    const store = await cookies();
    store.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "회원가입에 실패했습니다." },
      { status: 400 },
    );
  }
}