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
  // Optional technician profile photo (falls back to the name initial).
  technicianImage?: string | null;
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

// Used by the service details page. Returns null when the service is missing.
export async function getServiceById(id: string) {
  try {
    const res = await fetch(`${BASE_URL}/services/${id}`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as Service;
  } catch {
    return null;
  }
}

export type PublicServicesParams = {
  search?: string;
  category?: string;
  serviceMode?: string;
  sort?: string;
};

// Only services that are approved by an admin and currently available.
export function getPublicServices(params: PublicServicesParams = {}) {
  const query = new URLSearchParams({
    available: "true",
    approvalStatus: "approved",
  });

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.category?.trim()) {
    query.set("category", params.category.trim());
  }

  if (params.serviceMode?.trim()) {
    query.set("serviceMode", params.serviceMode.trim());
  }

  if (params.sort?.trim()) {
    query.set("sort", params.sort.trim());
  }

  return request<Service[]>(`/services?${query.toString()}`, {
    cache: "no-store",
  });
}

// Services waiting for admin approval (admin dashboard overview), newest first.
export function getPendingServices() {
  return request<Service[]>(`/services?approvalStatus=pending`, {
    cache: "no-store",
  });
}

// Every service from every technician (admin panel), newest first.
export function getAllServices() {
  return request<Service[]>(`/services`, { cache: "no-store" });
}

export type ServiceApprovalResult = {
  acknowledged: boolean;
  modifiedCount: number;
  service: Service;
};

// Protected admin action: approve or reject a service. The server verifies
// that requesterEmail belongs to an admin before saving the decision.
export function updateServiceApproval(
  id: string,
  approvalStatus: ApprovalStatus,
  requesterEmail: string
) {
  return request<ServiceApprovalResult>(`/services/${id}/approval`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ approvalStatus, requesterEmail }),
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

