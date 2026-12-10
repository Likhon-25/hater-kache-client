import { apiRequest } from "@/lib/api";

export type TechnicianEarning = {
  name: string;
  email: string;
  total: number;
  payments: number;
};

export type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
  totalRevenue: number;
  totalPayments: number;
  payingCustomers: number;
  technicianEarnings: TechnicianEarning[];
};

// Overview numbers for the admin dashboard (users, services and revenue).
export function getAdminStats(): Promise<AdminStats> {
  return apiRequest<AdminStats>("/api/admin/stats");
}
