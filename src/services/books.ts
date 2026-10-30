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


export async function getAllBooks(): Promise<Book[]> {
  const response = await apiRequest<{ books: Book[] }>(
    "/api/books"
  );

  return response.books;
}