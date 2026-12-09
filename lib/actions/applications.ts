const BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(
    /\/+$/,
    ""
  );

  export async function applyServices() {
    const res = await fetch(`${BASE_URL}/services/apply`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });
    return res.json();
  }