import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForTokens, fetchGoogleUserInfo } from "@/lib/google-oauth";
import { signInWithGoogleProfile } from "@/actions/authActions";

function redirectBase(): URL {
  const base = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return new URL(base.replace(/\/$/, ""));
}

export async function GET(request: Request) {
  const base = redirectBase();
  const url = new URL(request.url);
  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    const msg = oauthError === "access_denied" ? "Sign in was cancelled" : oauthError;
    return NextResponse.redirect(new URL(`/signin?error=${encodeURIComponent(msg)}`, base));
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  cookieStore.delete("oauth_state");

  if (!code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(
      new URL("/signin?error=" + encodeURIComponent("Invalid or expired sign-in session"), base)
    );
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    const profile = await fetchGoogleUserInfo(tokens.access_token);
    await signInWithGoogleProfile(profile);
  } catch (e) {
    console.error(e);
    return NextResponse.redirect(
      new URL("/signin?error=" + encodeURIComponent("Could not complete Google sign in"), base)
    );
  }

  return NextResponse.redirect(new URL("/blog", base));
}
