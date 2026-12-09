import { apiRequest } from "@/lib/api";

export type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
};

// Overview counts for the admin dashboard (users, technicians, pending services).
export function getAdminStats(): Promise<AdminStats> {
  return apiRequest<AdminStats>("/api/admin/stats");
}
