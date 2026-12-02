import { getToken } from "./authToken";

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


export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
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
    let code = "HTTP_ERROR";

    if (
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      code = data.error;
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