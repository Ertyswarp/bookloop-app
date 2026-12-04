
import { apiRequest } from "./api";
import { clearToken, getRefreshToken } from "./authToken";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

export interface RegisterResponse {
  message: string;
  user: User;
}

export interface LoginResponse {
  /** Identique à accessToken (ancien nom, conservé par l'API). */
  token: string;
  accessToken?: string;
  refreshToken?: string;
  user: User;
}

export interface MeResponse {
  user: User;
}

export async function register(
  input: RegisterInput
): Promise<RegisterResponse> {
  return apiRequest<RegisterResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function login(
  input: LoginInput
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getCurrentUser(): Promise<MeResponse> {
  return apiRequest<MeResponse>("/api/auth/me");
}

/** Déconnexion : efface les jetons et révoque la session côté API. */
export function logout(): void {
  const refreshToken = getRefreshToken();

  clearToken();

  if (refreshToken) {
    apiRequest<void>("/api/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }).catch(() => {
      // La session expirera d'elle-même au bout de 7 jours.
    });
  }
}