import { apiRequest } from "./api";

export type BookStatus = "AVAILABLE" | "LOANED" | "HIDDEN";

export interface Book {
  id: string;
  ownerId: string;
  title: string;
  author: string;
  genre: string | null;
  condition: string;
  photoUrl: string | null;
  status: BookStatus;
  createdAt: string;
  updatedAt: string;
  owner?: {
    id: string;
    name: string;
    location: string | null;
    ratingAvg: number | null;
  };
}

export interface CreateBookInput {
  title: string;
  author: string;
  genre?: string;
  condition: string;
  photoUrl?: string;
}

export interface UpdateBookInput extends Partial<CreateBookInput> {
  status?: "AVAILABLE" | "HIDDEN";
}

export async function getMyBooks(): Promise<Book[]> {
  const response = await apiRequest<{ books: Book[] }>(
    "/api/books/mine"
  );

  return response.books;
}

export async function createBook(
  input: CreateBookInput
): Promise<Book> {
  const response = await apiRequest<{ book: Book }>(
    "/api/books",
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );

  return response.book;
}

export async function updateBook(
  id: string,
  input: UpdateBookInput
): Promise<Book> {
  const response = await apiRequest<{ book: Book }>(
    `/api/books/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );

  return response.book;
}

export async function deleteBook(id: string): Promise<void> {
  await apiRequest<void>(
    `/api/books/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}



export interface BookSearchFilters {
  query?: string;
  genre?: string;
  location?: string;
}

export interface AvailableBookFilters {
  genres: string[];
  cities: string[];
}

export async function getAllBooks(
  filters: BookSearchFilters = {}
): Promise<Book[]> {
  const params = new URLSearchParams();

  if (filters.query?.trim()) {
    params.set("query", filters.query.trim());
  }

  if (filters.genre) {
    params.set("genre", filters.genre);
  }

  if (filters.location) {
    params.set("location", filters.location);
  }

  const queryString = params.toString();

  const endpoint = queryString
    ? `/api/books?${queryString}`
    : "/api/books";

  const response = await apiRequest<{ books: Book[] }>(
    endpoint
  );

  return response.books;
}

export async function getAvailableBookFilters():
  Promise<AvailableBookFilters> {
  const response = await apiRequest<{
    filters: AvailableBookFilters;
  }>("/api/books/filters");

  return response.filters;
}