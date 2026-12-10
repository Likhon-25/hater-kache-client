import { apiRequest } from "@/lib/api";

const BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000").replace(
    /\/+$/,
    ""
  );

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

// Create a service. The server takes the technician identity from the token
// and always saves new services as pending.
export function createService(data: ServicePayload) {
  return apiRequest<{ acknowledged: boolean; insertedId: string }>(
    "/api/services",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

// The signed-in technician's own services (including pending ones).
export function getServicesByTechnician() {
  return apiRequest<Service[]>("/api/services/technician");
}

// Used by the service details page. Returns null when the service is missing.
export async function getServiceById(id: string) {
  try {
    const res = await fetch(`${BASE_URL}/api/services/${id}`, {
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

// Public listing. The server only returns approved + available services.
export async function getPublicServices(params: PublicServicesParams = {}) {
  const query = new URLSearchParams();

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

  const suffix = query.toString();
  const response = await fetch(
    `/api/backend/api/services${suffix ? `?${suffix}` : ""}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Could not load services. Please try again.");
  }

  return (await response.json()) as Service[];
}

// Six newest approved + available services (home page featured section).
export async function getLatestServices() {
  const response = await fetch("/api/backend/api/services/latest", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not load services. Please try again.");
  }

  return (await response.json()) as Service[];
}

// Services waiting for admin approval (admin dashboard overview), newest first.
export function getPendingServices() {
  return apiRequest<Service[]>("/api/admin/services?approvalStatus=pending");
}
// Every service from every technician (admin panel), newest first.
export function getAllServices() {
  return apiRequest<Service[]>("/api/admin/services");
}

export type ServiceApprovalResult = {
  acknowledged: boolean;
  modifiedCount: number;
  service: Service;
};

// Protected admin action: approve or reject a service.
export function updateServiceApproval(
  id: string,
  approvalStatus: ApprovalStatus
) {
  return apiRequest<ServiceApprovalResult>(
    `/api/admin/services/${id}/approval`,
    {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus }),
    }
  );
}

export function updateService(id: string, data: ServiceUpdatePayload) {
  return apiRequest<{ acknowledged: boolean; modifiedCount: number }>(
    `/api/services/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
}

export function deleteService(id: string) {
  return apiRequest<{ acknowledged: boolean; deletedCount: number }>(
    `/api/services/${id}`,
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
