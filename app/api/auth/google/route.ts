import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  buildGoogleAuthorizationUrl,
  generateOAuthState,
  resolveAppBaseUrl,
} from "@/lib/google-oauth";

export async function GET(request: Request) {
  const signinError = (msg: string) =>
    NextResponse.redirect(
      new URL(`/signin?error=${encodeURIComponent(msg)}`, resolveAppBaseUrl(request))
    );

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
    const url = buildGoogleAuthorizationUrl(state, request);
    return NextResponse.redirect(url);
  } catch (e) {
    console.error(e);
    return signinError(
      "OAuth is not configured. Check GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and NEXT_PUBLIC_APP_URL (must start with https://)."
    );
  }
}
