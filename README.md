# Teachverse

A Next.js application with email/password authentication and **Google sign-in** implemented with the standard OAuth 2.0 **authorization code** flow—using plain HTTP requests (`fetch`) to Google’s endpoints, without Auth.js, Passport, or other OAuth libraries.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Copy `.env.example` to `.env` and fill in values. For Google OAuth you need:

| Variable | Purpose |
|----------|---------|
| `GOOGLE_CLIENT_ID` | OAuth 2.0 Client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Client secret (server-only; never expose to the browser) |
| `NEXT_PUBLIC_APP_URL` | Public base URL of your app, **no trailing slash** (e.g. `http://localhost:3000` or `https://yourdomain.com`) |
| `JWT_SECRET` | Secret used to sign session cookies (used for both email/password and Google sign-in) |

The redirect URI sent to Google is always:

```text
{NEXT_PUBLIC_APP_URL}/api/auth/google/callback
```

Register that exact URL under **Authorized redirect URIs** in [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → your OAuth 2.0 Client ID (type: **Web application**).

---

## Google OAuth: how it works (full detail)

This section describes **what OAuth does**, **why each step exists**, and **how this codebase implements it**.

### Why OAuth exists

Your app should not ask users for their Google password. Instead, Google runs the login UI, and your app only receives **proof** that Google authenticated a specific user. That proof comes in the form of an **authorization code** (one-time) that your **server** trades for tokens, using a **client secret** that must never ship to the browser.

### OAuth 2.0 authorization code flow (this project)

Google (and most identity providers) support the **authorization code** grant. At a high level:

1. The **browser** is sent to Google’s authorization page.
2. The user signs in and **consents** to the scopes your app requested.
3. Google **redirects back** to your app with a **short-lived `code`** in the query string.
4. Your **server** exchanges that `code` (plus `client_id`, `client_secret`, and the same `redirect_uri`) for an **access token** at Google’s token endpoint.
5. Your server calls Google’s **userinfo** API with the access token to read **profile fields** (email, name, picture).
6. Your server creates or updates a **local user record**, then issues your own **session** (here: a signed **JWT** in an **httpOnly** cookie), same as email/password sign-in.

No step exposes the **client secret** or **long-lived Google tokens** to the client in this setup; the browser only sees redirects and your app’s cookie (HTTP-only for the JWT).

### The `state` parameter (CSRF protection)

When redirecting the user to Google, the app generates a random **`state`** string and:

- Sends it to Google as a query parameter (Google echoes it back on redirect).
- Stores the same value in an **`oauth_state` httpOnly cookie** (10-minute lifetime).

On callback, the handler compares **`state` from the URL** with **`oauth_state` from the cookie**. If they do not match, or the cookie is missing, the request is rejected. That mitigates **cross-site request forgery** where an attacker might trick a logged-in victim into hitting your callback with a **valid `code` meant for the attacker’s session**. Binding `code` to a secret only your legitimate flow possesses (`state` + cookie) closes that gap.

### Scopes used

The authorization URL requests:

- `openid` — OpenID Connect layer (identity).
- `email` — Access to email address (subject to user consent).
- `profile` — Basic profile (e.g. name, picture).

These map to the [OpenID Connect](https://openid.net/connect/) userinfo response used after token exchange.

### Endpoints (Google)

| Step | URL | Role |
|------|-----|------|
| Authorize | `https://accounts.google.com/o/oauth2/v2/auth` | User login + consent; returns `code` (and `state`) to your redirect URI |
| Token | `https://oauth2.googleapis.com/token` | Server exchanges `code` for `access_token` (and optionally other fields) |
| Userinfo | `https://www.googleapis.com/oauth2/v3/userinfo` | Server reads `sub`, `email`, `name`, `picture` with `Authorization: Bearer <access_token>` |

### Code map

| Piece | File / route | Responsibility |
|-------|----------------|------------------|
| OAuth helpers | `lib/google-oauth.ts` | Random `state`, build authorize URL, `redirect_uri`, `fetch` token + userinfo |
| Start OAuth | `GET /api/auth/google` | `app/api/auth/google/route.ts` — set `oauth_state` cookie, redirect to Google |
| Finish OAuth | `GET /api/auth/google/callback` | `app/api/auth/google/callback/route.ts` — validate `state`, exchange `code`, load profile, set session |
| Session + DB | `actions/authActions.ts` | `signInWithGoogleProfile` — upsert `User`, set `accessToken` JWT cookie |
| UI | `components/GoogleOAuthButton.tsx` | Link to `/api/auth/google` on sign-in and sign-up pages |
| User model | `models/User.ts` | `googleId` (optional, unique when set), optional `password` for Google-only users |

### User records and account linking

- **`sub`** from Google userinfo is stored as **`googleId`** (Google’s stable subject identifier for that account).
- Lookup order: find by **`googleId`**, else by **`email`**.
- If a user already exists with that **email** but no `googleId`, the first successful Google sign-in **links** the account (sets `googleId`, updates `profilePicture` when present).
- New Google users are created **without a password**; email/password sign-in then shows an error that the account uses Google, unless you add password setup later.

### Session after Google sign-in

After a successful OAuth callback, the app sets the same **`accessToken`** cookie as password sign-in: a **JWT** signed with `JWT_SECRET`, containing the user’s MongoDB `id`, with a **1 hour** expiry. Subsequent requests use `getUserId` / `getUserIdSafe` like any other logged-in user.

### Error handling

- User cancels Google UI: Google may redirect with `error=access_denied` → user-friendly message and redirect to `/signin`.
- Invalid or expired `state`: redirect to `/signin` with an error query param; the sign-in page reads it and shows a toast.
- Token exchange or userinfo failure: redirect to `/signin` with a generic error.
- Missing OAuth env config on start: `/api/auth/google` redirects to `/signin?error=oauth_config`.

### Security checklist

- Keep **`GOOGLE_CLIENT_SECRET`** and **`JWT_SECRET`** only on the server (never in client bundles).
- Use **`NEXT_PUBLIC_APP_URL`** that exactly matches the URL users use (scheme, host, port); mismatch breaks `redirect_uri` validation.
- In production, serve over **HTTPS**; cookies use `secure` in production in this codebase.

### Flow diagram

```mermaid
sequenceDiagram
  participant Browser
  participant App as Next.js (your server)
  participant Google

  Browser->>App: GET /api/auth/google
  App->>App: Set oauth_state cookie, build authorize URL
  App-->>Browser: 302 → accounts.google.com (state in query)
  Browser->>Google: User signs in / consents
  Google-->>Browser: 302 → /api/auth/google/callback?code=...&state=...
  Browser->>App: GET /api/auth/google/callback
  App->>App: Verify state vs cookie
  App->>Google: POST /token (code + client_secret)
  Google-->>App: access_token
  App->>Google: GET /userinfo (Bearer access_token)
  Google-->>App: sub, email, name, picture
  App->>App: Upsert User, set JWT cookie
  App-->>Browser: 302 → /blog
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Google OAuth 2.0 for web server applications](https://developers.google.com/identity/protocols/oauth2/web-server)
