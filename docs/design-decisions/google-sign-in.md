# Google Sign-In for the Portfolio

## Decision

Make Sign In with Google the primary entry point when an environment has a configured Google OAuth client and an approved audience. Keep the demo access code for invited guests, including deployments that have yet to configure Google. Use the existing Leading Educators sign-in card, typography, and colors around Google's approved button. Keep a single sign-in flow across the project collection and direct links.

Use Google's server-side OpenID Connect authorization code flow with PKCE, state, and nonce. Use an expiring signed HttpOnly browser cookie to bind the OAuth transaction to the request and its same-origin destination. Exchange the code and verify the ID token using Google's Node library. Grant access only after checking that the verified Google identity matches an explicit account or the verified Google Workspace hosted domain configured for that environment. Issue the same application session used for demo access. Request only identity and email scopes. Store no Google access or refresh tokens.

## Research and rationale

- The OpenID Connect reference requires an exact registered callback and distinguishes verified Workspace membership from an email suffix. The design verifies the signed token, checks the hosted domain when applicable, and limits requests to the identity and email scopes. [Google OpenID Connect reference](https://developers.google.com/identity/openid-connect/reference)
- A random state binds callbacks to the browser transaction, and a nonce binds the identity token to the request. Google's Node library also supports generating an S256 PKCE challenge and exchanging the code with the verifier. [Google OpenID Connect guide](https://developers.google.com/identity/openid-connect/openid-connect) · [Google Node library PKCE sample](https://github.com/googleapis/google-auth-library-nodejs/blob/main/samples/oauth2-codeVerifier.js)
- Google's approved branding assets provide the provider button. A secondary demo-code option keeps invited educators moving without requiring an account shared with the project. [Sign in with Google branding guidelines](https://developers.google.com/identity/branding-guidelines)

## Verification

Baseline at `12e0da8` passed typecheck, lint, all 202 existing tests, and the build. Verify a successful Google callback, rejection of invalid transactions and unapproved identities, error recovery, preservation of the requested page, session persistence and logout, and the demo-code fallback. Check the shared screen on desktop, mobile, with a keyboard, and at 200% zoom. Verify the deployed flow using a registered callback and an approved Google test account.
