import crypto from "crypto";

export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Public origin (scheme + host [+ port]), no path. Prefer NEXT_PUBLIC_APP_URL so it
 * matches Google Cloud exactly; if unset, use the request URL (helps when env is missing on the host).
 */
export function resolveAppBaseUrl(request: Request): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (fromEnv) {
    const normalized = fromEnv.replace(/\/$/, "");
    if (!/^https?:\/\//i.test(normalized)) {
      throw new Error(
        "NEXT_PUBLIC_APP_URL must include the scheme, e.g. https://techverse.itskrvikash.com"
      );
    }
    return normalized;
  }
  return new URL(request.url).origin;
}

export function getGoogleRedirectUri(request: Request): string {
  return `${resolveAppBaseUrl(request)}/api/auth/google/callback`;
}

export function buildGoogleAuthorizationUrl(state: string, request: Request): string {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not set");
  }
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleRedirectUri(request),
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in?: number;
};

export async function exchangeCodeForTokens(code: string, request: Request): Promise<TokenResponse> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials are not configured");
  }
  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: getGoogleRedirectUri(request),
    grant_type: "authorization_code",
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("Google token exchange failed:", res.status, text);
    throw new Error("Failed to exchange authorization code");
  }
  return res.json() as Promise<TokenResponse>;
}

export type GoogleUserInfo = {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

export async function fetchGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    console.error("Google userinfo failed:", res.status, text);
    throw new Error("Failed to fetch Google profile");
  }
  return res.json() as Promise<GoogleUserInfo>;
}
