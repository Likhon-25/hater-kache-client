const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export type ApprovalStatus = "pending" | "approved" | "rejected";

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
  approvalStatus: ApprovalStatus;
  isAvailable: boolean;
  createdAt: string;
};

export type Service = ServicePayload & {
  _id: string;
};

export type ServiceUpdatePayload = Partial<
  Omit<ServicePayload, "createdAt" | "technicianName" | "technicianEmail">
>;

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

export function createService(data: ServicePayload) {
  return request<{ acknowledged: boolean; insertedId: string }>("/services", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

export function getServicesByTechnician(technicianEmail: string) {
  return request<Service[]>(
    `/services?technicianEmail=${encodeURIComponent(technicianEmail)}`
  );
}

// Only services that are approved by an admin and currently available.
export function getPublicServices() {
  return request<Service[]>("/services?available=true&approvalStatus=approved", {
    cache: "no-store",
  });
}

export function updateService(id: string, data: ServiceUpdatePayload) {
  return request<{ acknowledged: boolean; modifiedCount: number }>(
    `/services/${id}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
}

export function deleteService(id: string) {
  return request<{ acknowledged: boolean; deletedCount: number }>(
    `/services/${id}`,
    {
      method: "DELETE",
    }
  );
}

export async function uploadServiceImage(image: File) {
  const formData = new FormData();
  formData.append("image", image);

  let res: Response;

  try {
    res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Could not upload the image. Please try again.");
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || "Image upload failed.");
  }

  return data as { url: string; displayUrl: string };
}

