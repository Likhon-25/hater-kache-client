const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type UserRole = "customer" | "technician" | "admin";

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role?: UserRole;
  area?: string;
  image?: string;
  createdAt?: string;
};

export type UpdateUserRoleResult = {
  acknowledged: boolean;
  modifiedCount: number;
  user: AdminUser;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error(
      "Could not reach the server. Please make sure the backend is running."
    );
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      data?.message || "Something went wrong. Please try again."
    );
  }

  return data as T;
}

// Every registered account, newest first (admin panel).
export function getUsers() {
  return request<AdminUser[]>(`/users`, { cache: "no-store" });
}

// Change another user's role. The server verifies that requesterEmail is an
// admin and rejects attempts to change the requester's own role.
export function updateUserRole(
  id: string,
  role: UserRole,
  requesterEmail: string
) {
  return request<UpdateUserRoleResult>(`/users/${id}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role, requesterEmail }),
  });
}
