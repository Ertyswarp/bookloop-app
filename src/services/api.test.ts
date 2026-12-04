import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "./api";
import { getRefreshToken, getToken, setTokens } from "./authToken";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const authHeader = (call: unknown[]) =>
  new Headers((call[1] as RequestInit).headers).get("Authorization");

describe("apiRequest with refresh-token rotation", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    sessionStorage.clear();
    setTokens("old-access", "old-refresh");
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the access token as a Bearer header", async () => {
    fetchMock.mockResolvedValueOnce(json(200, { books: [] }));

    await expect(apiRequest("/api/books/mine")).resolves.toEqual({ books: [] });
    expect(authHeader(fetchMock.mock.calls[0])).toBe("Bearer old-access");
  });

  it("renews an expired access token once, then replays the request", async () => {
    fetchMock
      .mockResolvedValueOnce(json(401, { error: "TOKEN_EXPIRED" }))
      .mockResolvedValueOnce(json(200, { accessToken: "new-access", refreshToken: "new-refresh" }))
      .mockResolvedValueOnce(json(200, { user: { id: "u1" } }));

    await expect(apiRequest("/api/auth/me")).resolves.toEqual({ user: { id: "u1" } });

    expect(fetchMock.mock.calls[1][0]).toBe("/api/auth/refresh");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ refreshToken: "old-refresh" });
    expect(authHeader(fetchMock.mock.calls[2])).toBe("Bearer new-access");
    expect(getToken()).toBe("new-access");
    expect(getRefreshToken()).toBe("new-refresh");
  });

  it("uses a single refresh for requests that expire at the same time", async () => {
    fetchMock.mockImplementation(async (url: string, init: RequestInit) => {
      if (url === "/api/auth/refresh") {
        return json(200, { accessToken: "new-access", refreshToken: "new-refresh" });
      }
      const auth = new Headers(init.headers).get("Authorization");
      return auth === "Bearer new-access" ? json(200, { ok: true }) : json(401, { error: "TOKEN_EXPIRED" });
    });

    await Promise.all([apiRequest("/api/books/mine"), apiRequest("/api/loans/mine")]);

    const refreshCalls = fetchMock.mock.calls.filter(([url]) => url === "/api/auth/refresh");
    expect(refreshCalls).toHaveLength(1);
  });

  it("signs the user out when the refresh token is refused", async () => {
    const unauthorized = vi.fn();
    window.addEventListener("bookloop:unauthorized", unauthorized);

    fetchMock
      .mockResolvedValueOnce(json(401, { error: "TOKEN_EXPIRED" }))
      .mockResolvedValueOnce(json(401, { error: "INVALID_REFRESH_TOKEN" }));

    await expect(apiRequest("/api/auth/me")).rejects.toMatchObject({ status: 401, code: "TOKEN_EXPIRED" });
    expect(unauthorized).toHaveBeenCalledOnce();

    window.removeEventListener("bookloop:unauthorized", unauthorized);
  });

  it("does not try to refresh for other errors", async () => {
    fetchMock.mockResolvedValueOnce(json(409, { error: "BOOK_NOT_AVAILABLE" }));

    const error = await apiRequest("/api/loans", { method: "POST", body: "{}" }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe("BOOK_NOT_AVAILABLE");
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("reports a network failure", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(apiRequest("/api/books")).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });
});
