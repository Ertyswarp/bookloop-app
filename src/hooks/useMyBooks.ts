import { useEffect, useState } from "react";
import {
  createBook,
  deleteBook,
  getMyBooks,
  updateBook,
  type Book,
  type CreateBookInput,
  type UpdateBookInput,
} from "../services/books";
import { getErrorMessage } from "../services/errorMessages";

/**
 * Hook personnalisé (TP8) : centralise le chargement et les actions CRUD
 * du catalogue personnel, pour que les composants restent simples.
 * Les actions renvoient une promesse : la page affiche le succès ou l'erreur.
 */
export default function useMyBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getMyBooks()
      .then((result) => {
        if (active) setBooks(result);
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function reload() {
    setLoading(true);
    setError("");

    try {
      setBooks(await getMyBooks());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function addBook(input: CreateBookInput) {
    const created = await createBook(input);
    setBooks((previous) => [created, ...previous]);
    return created;
  }

  async function editBook(id: string, input: UpdateBookInput) {
    const updated = await updateBook(id, input);
    setBooks((previous) => previous.map((book) => (book.id === id ? updated : book)));
    return updated;
  }

  async function removeBook(id: string) {
    await deleteBook(id);
    setBooks((previous) => previous.filter((book) => book.id !== id));
  }

  /** Masque un livre disponible, ou remet en ligne un livre masqué. */
  function toggleVisibility(book: Book) {
    return editBook(book.id, {
      status: book.status === "HIDDEN" ? "AVAILABLE" : "HIDDEN",
    });
  }

  return { books, loading, error, reload, addBook, editBook, removeBook, toggleVisibility };
}
