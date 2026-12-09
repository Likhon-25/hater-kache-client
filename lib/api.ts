const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

type CachedToken = {
  token: string;
  expiresAt: number;
};

let cachedToken: CachedToken | null = null;
let pendingToken: Promise<CachedToken> | null = null;

async function fetchAccessToken(forceRefresh = false): Promise<CachedToken> {
  if (
    !forceRefresh &&
    cachedToken &&
    cachedToken.expiresAt - 60_000 > Date.now()
  ) {
    return cachedToken;
  }

  if (pendingToken) {
    return pendingToken;
  }

  pendingToken = (async () => {
    const response = await fetch("/api/auth/token", {
      cache: "no-store",
      credentials: "same-origin",
    });

    if (!response.ok) {
      cachedToken = null;
      throw new Error("Your session has expired. Please sign in again.");
    }

    const payload = await response.json();

    if (!payload?.token) {
      cachedToken = null;
      throw new Error("Your session has expired. Please sign in again.");
    }

    cachedToken = {
      token: payload.token as string,
      expiresAt:
        Number(payload.expiresAt) || Date.now() + 55 * 60 * 1000,
    };

    return cachedToken;
  })();

  try {
    return await pendingToken;
  } finally {
    pendingToken = null;
  }
}

/**
 * Calls the Express API with the signed-in user's access token.
 * A single 401 response triggers one forced token refresh and retry.
 */
export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  async function send(forceRefresh: boolean) {
    const { token } = await fetchAccessToken(forceRefresh);
    const headers = new Headers(options.headers);

    headers.set("Authorization", `Bearer ${token}`);

    if (
      options.body &&
      !headers.has("Content-Type") &&
      !(options.body instanceof FormData)
    ) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      cache: options.cache ?? "no-store",
    });
  }

  let response = await send(false);

  if (response.status === 401) {
    cachedToken = null;
    response = await send(true);
  }

  return response;
}

/** Authenticated JSON request helper with a friendly error message. */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await authFetch(path, options);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Please sign in again")
    ) {
      throw error;
    }

    throw new Error(
      "Could not reach the server. Please make sure the backend is running."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data as T;
}
