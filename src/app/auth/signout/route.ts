import { NextResponse } from "next/server";
import { signOut } from "@/auth";

export async function POST(request: Request) {
  if (process.env.AUTH_SECRET) {
    await signOut({ redirectTo: "/" });
  }
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
