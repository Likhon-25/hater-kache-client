const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
};

// Overview counts for the admin dashboard (users, technicians, pending services).
export async function getAdminStats(): Promise<AdminStats> {
  const response = await fetch(`${BASE_URL}/stats`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Could not load dashboard stats.");
  }

  return response.json();
}
