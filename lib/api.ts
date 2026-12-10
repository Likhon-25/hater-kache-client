// Small helper that calls the Express API with the signed-in user's JWT.

let token = "";
let tokenExpiresAt = 0;

// Ask our own server for an access token (keeps it until it expires).
async function getToken(): Promise<string> {
  if (token && tokenExpiresAt > Date.now()) {
    return token;
  }

  const res = await fetch("/api/auth/token", { cache: "no-store" });

  if (!res.ok) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const data = await res.json();
  token = data.token;
  tokenExpiresAt = Number(data.expiresAt) || Date.now() + 55 * 60 * 1000;

  return token;
}

// Fetch the Express API with the token attached.
export async function authFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  async function send(accessToken: string) {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);

    if (
      options.body &&
      !headers.has("Content-Type") &&
      !(options.body instanceof FormData)
    ) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`/api/backend${path}`, {
      ...options,
      headers,
      cache: options.cache ?? "no-store",
    });
  }

  let response = await send(await getToken());

  // Token expired: get a new one and try once more.
  if (response.status === 401) {
    token = "";
    response = await send(await getToken());
  }

  return response;
}

// Same as authFetch, but also parses the JSON and throws a friendly error.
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
