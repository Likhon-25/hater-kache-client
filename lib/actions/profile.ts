import { apiRequest } from "@/lib/api";

export type UpdateProfilePayload = {
  name?: string;
  phone?: string;
  area?: string;
  bio?: string;
  image?: string;
};

export type UpdateProfileResult = {
  acknowledged: boolean;
  modifiedCount: number;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
};

// Updates the signed-in user's own profile. The server uses the email from the
// verified token, so one user can never edit another user's profile.
export function updateProfile(payload: UpdateProfilePayload) {
  return apiRequest<UpdateProfileResult>("/api/users/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
