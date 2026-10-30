import { apiRequest } from "./api";

export interface Review {
  id: string;
  loanId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export async function getMyReviews(): Promise<Review[]> {
  const response = await apiRequest<{ reviews: Review[] }>(
    "/api/reviews/mine"
  );

  return response.reviews;
}

export async function submitReview(data: {
  loanId: string;
  rating: number;
  comment?: string;
}): Promise<void> {
  await apiRequest("/api/reviews", {
    method: "POST",
    body: JSON.stringify(data),
  });
}