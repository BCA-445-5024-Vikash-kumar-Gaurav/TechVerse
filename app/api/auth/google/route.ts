import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { buildGoogleAuthorizationUrl, generateOAuthState } from "@/lib/google-oauth";

export async function GET() {
  try {
    const state = generateOAuthState();
    const cookieStore = await cookies();
    cookieStore.set("oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    });
    const url = buildGoogleAuthorizationUrl(state);
    return NextResponse.redirect(url);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(
      new URL("/signin?error=oauth_config", process.env.NEXT_PUBLIC_APP_URL )
    );
  }
}
