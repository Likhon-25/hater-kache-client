const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type ServicePayload = {
  title: string;
  category: string;
  description: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  serviceImage: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending";
  isAvailable: boolean;
  createdAt: string;
};

export async function createService(data: ServicePayload) {
  let res: Response;

  try {
    res = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error(
      "Could not reach the server. Please make sure the backend is running."
    );
  }

  if (!res.ok) {
    throw new Error("Could not save the service. Please try again.");
  }

  return res.json();
}
