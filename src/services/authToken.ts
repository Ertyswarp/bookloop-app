/*
 * Jetons de la session (cours : JWT avec expiration et rotation).
 * - access token : 15 minutes, envoyé dans l'en-tête Authorization ;
 * - refresh token : 7 jours, sert uniquement à obtenir un nouvel access token.
 * Stockés dans sessionStorage : la session s'arrête à la fermeture de l'onglet.
 */
const TOKEN_KEY = "bookloop_token";
const REFRESH_KEY = "bookloop_refresh_token";

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return sessionStorage.getItem(REFRESH_KEY);
}

export function setToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

/** Enregistre une nouvelle paire de jetons (connexion ou rotation). */
export function setTokens(accessToken: string, refreshToken?: string | null): void {
  sessionStorage.setItem(TOKEN_KEY, accessToken);

  if (refreshToken) {
    sessionStorage.setItem(REFRESH_KEY, refreshToken);
  }
}

export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}
