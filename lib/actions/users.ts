import { apiRequest } from "@/lib/api";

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

// Every registered account, newest first (admin panel).
export function getUsers() {
  return apiRequest<AdminUser[]>("/api/admin/users");
}

// Change another user's role. The server verifies the admin token and rejects
// attempts to change the requester's own role.
export function updateUserRole(id: string, role: UserRole) {
  return apiRequest<UpdateUserRoleResult>(`/api/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
