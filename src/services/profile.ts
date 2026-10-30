import { apiRequest } from "./api";

export interface Profile {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  sharePhoneWithLoans: boolean;
  location: string | null;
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