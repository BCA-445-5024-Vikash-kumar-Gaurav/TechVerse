import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeCodeForTokens,
  fetchGoogleUserInfo,
  resolveAppBaseUrl,
} from "@/lib/google-oauth";
import { signInWithGoogleProfile } from "@/actions/authActions";

export async function GET(request: Request) {
  const base = new URL(resolveAppBaseUrl(request));
  const toSignInError = (msg: string) =>
    NextResponse.redirect(new URL(`/signin?error=${encodeURIComponent(msg)}`, base));
  const url = new URL(request.url);
  const oauthError = url.searchParams.get("error");
  if (oauthError) {
    const msg = oauthError === "access_denied" ? "Sign in was cancelled" : oauthError;
    return toSignInError(msg);
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  cookieStore.delete("oauth_state");

  if (!code || !state || !savedState || state !== savedState) {
    return toSignInError("Invalid or expired sign-in session");
  }

  try {
    let tokens: Awaited<ReturnType<typeof exchangeCodeForTokens>>;
    try {
      tokens = await exchangeCodeForTokens(code, request);
    } catch (error) {
      console.error("OAuth callback failed at token exchange:", error);
      return toSignInError("Google token exchange failed");
    }

    let profile: Awaited<ReturnType<typeof fetchGoogleUserInfo>>;
    try {
      profile = await fetchGoogleUserInfo(tokens.access_token);
    } catch (error) {
      console.error("OAuth callback failed at user profile fetch:", error);
      return toSignInError("Google profile fetch failed");
    }

    try {
      await signInWithGoogleProfile(profile);
    } catch (error) {
      console.error("OAuth callback failed while creating local session:", error);
      return toSignInError("Local sign-in failed (DB/JWT)");
    }
  } catch (e) {
    console.error("Unexpected OAuth callback error:", e);
    return toSignInError("Could not complete Google sign in");
  }

  return NextResponse.redirect(new URL("/blog", base));
}
