import { apiRequest } from "./api";

export interface Profile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  sharePhoneWithLoans: boolean;
  location: string | null;
  role: "USER" | "ADMIN";
  ratingAvg: number | null;
  createdAt: string;
}

export async function getMyProfile(): Promise<Profile> {
  const response = await apiRequest<{ profile: Profile }>(
    "/api/profile/me"
  );

  return response.profile;
}

export async function updateMyProfile(data: {
  phoneNumber: string | null;
  sharePhoneWithLoans: boolean;
  location: string | null;
}): Promise<Profile> {
  const response = await apiRequest<{ profile: Profile }>(
    "/api/profile/me",
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

  return response.profile;
}

/** GDPR: right of access — returns all personal data as JSON. */
export async function exportMyData(): Promise<unknown> {
  return apiRequest<unknown>("/api/profile/me/export");
}

/** GDPR: right to erasure — soft-deletes and anonymises the account. */
export async function deleteMyAccount(): Promise<void> {
  await apiRequest<void>("/api/profile/me", { method: "DELETE" });
}
