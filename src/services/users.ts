import { apiRequest } from "./api";

export interface PublicUser {
  id: string;
  name: string;
  location: string | null;
  ratingAvg: number | null;
  createdAt: string;
  reviewCount: number;
  loansAsLender: number;
  reviewsReceived: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    author: { id: string; name: string };
  }[];
  books: {
    id: string;
    title: string;
    author: string;
    genre: string | null;
    condition: string;
  }[];
}

export async function getPublicUser(id: string): Promise<PublicUser> {
  const response = await apiRequest<{ user: PublicUser }>(
    `/api/users/${encodeURIComponent(id)}`
  );

  return response.user;
}
