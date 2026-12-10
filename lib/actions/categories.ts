import { apiRequest } from "@/lib/api";

export type Category = {
  _id: string;
  name: string;
  createdAt?: string;
};

// Public list of categories. Used by the home page and the category filters.
export async function getCategories() {
  const response = await fetch("/api/backend/api/categories", {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not load categories. Please try again.");
  }

  return (await response.json()) as Category[];
}

// Admin-only: add a new category. The server rejects duplicate names.
export function createCategory(name: string) {
  return apiRequest<Category>("/api/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}
