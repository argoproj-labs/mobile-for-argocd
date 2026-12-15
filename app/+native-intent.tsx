// Intercepts deep links before Expo Router turns them into navigation.
//
// The SSO flow in login.tsx redirects to `argocd://auth/callback?code=…`.
// On iOS, ASWebAuthenticationSession swallows that redirect. On Android, it
// also arrives as a regular deep link, so the router would try to navigate
// to `/auth/callback`, which has no screen, and show "Unmatched route".
// expo-web-browser picks up the code through its own Linking listener, so
// the router can safely ignore the callback.

const AUTH_CALLBACK = /^(?:argocd:\/\/)?\/?auth\/callback(?:[/?#]|$)/;

export function redirectSystemPath({
  path,
  initial,
}: {
  path: string;
  initial: boolean;
}): string | null {
  if (AUTH_CALLBACK.test(path)) {
    // Cold start from the callback (app was killed while the browser was
    // open): there is no pending auth session, so just open the app.
    // Otherwise stay where we are and let promptAsync() finish the login.
    return initial ? "/" : null;
  }
  return path;
}
