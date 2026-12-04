import { getRefreshToken, getToken, setTokens } from "./authToken";

// Vide par défaut : les requêtes partent vers /api, que le proxy Vite redirige
// vers http://localhost:3000. VITE_API_URL sert pour un back-end déployé ailleurs.
const API_URL = import.meta.env.VITE_API_URL ?? "";


export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/*
 * Renouvellement de l'access token (rotation des refresh tokens).
 * Un seul échange à la fois : l'API refuse un refresh token déjà utilisé et
 * ferme alors toutes les sessions, donc deux requêtes expirées en même temps
 * attendent le même renouvellement.
 */
let refreshing: Promise<boolean> | null = null;

export function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) return Promise.resolve(false);

  refreshing ??= (async () => {
    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) return false;

      const tokens = (await response.json()) as {
        accessToken: string;
        refreshToken: string;
      };

      setTokens(tokens.accessToken, tokens.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();

  return refreshing;
}

function readErrorCode(data: unknown): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  return "HTTP_ERROR";
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  retried = false
): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (options.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR");
  }

  const raw = await response.text();
  let data: unknown = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      if (response.ok) {
        throw new ApiError(
          response.status,
          "INVALID_API_RESPONSE"
        );
      }
    }
  }

  if (!response.ok) {
    const code = readErrorCode(data);

    // Access token expiré : on le renouvelle une fois, puis on rejoue la requête.
    if (response.status === 401 && code === "TOKEN_EXPIRED" && token && !retried) {
      if (await refreshAccessToken()) {
        return apiRequest<T>(endpoint, options, true);
      }
    }

    if (
      response.status === 401 &&
      token &&
      getToken() === token
    ) {
      window.dispatchEvent(
        new CustomEvent("bookloop:unauthorized", {
          detail: { token },
        })
      );
    }
    throw new ApiError(response.status, code);
  }

  return data as T;
}
