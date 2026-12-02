import { useState } from "react";
import { useAuth } from "../context/useAuth";
import BookForm from "../components/BookForm";
import BookRow from "../components/BookRow";
import useMyBooks from "../hooks/useMyBooks";
import type { Book, CreateBookInput } from "../services/books";
import { getErrorMessage } from "../services/errorMessages";

type FormState = { mode: "closed" } | { mode: "add" } | { mode: "edit"; book: Book };

export default function MyLibraryPage() {
  const { user } = useAuth();
  const { books, loading, error, reload, addBook, editBook, removeBook, toggleVisibility } =
    useMyBooks();

  const [form, setForm] = useState<FormState>({ mode: "closed" });
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  function clearMessages() {
    setActionError("");
    setSuccess("");
  }

  async function handleSubmit(input: CreateBookInput, status: "AVAILABLE" | "HIDDEN") {
    clearMessages();
    setSaving(true);

    try {
      if (form.mode === "edit") {
        await editBook(form.book.id, { ...input, status });
        setSuccess("Book updated successfully.");
      } else {
        await addBook(input);
        setSuccess("Book added successfully.");
      }

      setForm({ mode: "closed" });
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function runAction(book: Book, action: () => Promise<unknown>, done: string) {
    clearMessages();
    setBusyId(book.id);

    try {
      await action();
      setSuccess(done);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  function handleDelete(book: Book) {
    if (!window.confirm(`Are you sure you want to delete "${book.title}"?`)) return;

    void runAction(book, () => removeBook(book.id), "Book deleted successfully.");
  }

  function handleToggle(book: Book) {
    void runAction(
      book,
      () => toggleVisibility(book),
      book.status === "HIDDEN" ? "Book is visible again." : "Book hidden from the catalog."
    );
  }

  return (
    <main className="library-page">
      <div className="library-header">
        <div>
          <h1>My Library</h1>
          <p>Manage your personal book collection, {user?.name}.</p>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => void reload()} disabled={loading}>
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              clearMessages();
              setForm({ mode: "add" });
            }}
          >
            Add Book
          </button>
        </div>
      </div>

      {(error || actionError) && <p role="alert">{actionError || error}</p>}
      {success && <p role="status">{success}</p>}

      {form.mode !== "closed" && (
        <BookForm
          // Une nouvelle clé remet le formulaire contrôlé à zéro pour chaque livre.
          key={form.mode === "edit" ? form.book.id : "new"}
          book={form.mode === "edit" ? form.book : null}
          saving={saving}
          onSubmit={(input, status) => void handleSubmit(input, status)}
          onCancel={() => setForm({ mode: "closed" })}
        />
      )}

      <section>
        <h2>My Books ({books.length})</h2>

        {loading ? (
          <p>Loading your books...</p>
        ) : books.length === 0 ? (
          <p>You haven't added any books yet.</p>
        ) : (
          <div className="books-grid">
            {books.map((book) => (
              <BookRow
                key={book.id}
                book={book}
                busy={busyId === book.id}
                onEdit={(selected) => {
                  clearMessages();
                  setForm({ mode: "edit", book: selected });
                }}
                onToggleVisibility={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
