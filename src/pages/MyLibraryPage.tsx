import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../context/useAuth";
import {
  getMyBooks,
  createBook,
  updateBook,
  deleteBook,
  type Book,
  type CreateBookInput,
} from "../services/books";

const emptyForm: CreateBookInput = {
  title: "",
  author: "",
  genre: "",
  condition: "Good",
  photoUrl: "",
};

export default function MyLibraryPage() {
  const { user } = useAuth();

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [form, setForm] = useState<CreateBookInput>({ ...emptyForm });
  const [formStatus, setFormStatus] = useState<
    "AVAILABLE" | "HIDDEN"
  >("AVAILABLE");

  useEffect(() => {
    let active = true;

    async function loadBooks() {
      try {
        const result = await getMyBooks();
        if (active) setBooks(result);
      } catch {
        if (active) setError("Unable to load your books.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadBooks();

    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setForm({ ...emptyForm });
    setFormStatus("AVAILABLE");
    setEditingBook(null);
    setShowForm(false);
  }

  function handleAdd() {
    setError("");
    setSuccess("");
    setForm({ ...emptyForm });
    setFormStatus("AVAILABLE");
    setEditingBook(null);
    setShowForm(true);
  }

  function handleEdit(book: Book) {
    if (book.status === "LOANED") return;

    setError("");
    setSuccess("");
    setEditingBook(book);

    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre ?? "",
      condition: book.condition,
      photoUrl: book.photoUrl ?? "",
    });

    setFormStatus(book.status);
    setShowForm(true);
  }

  function updateField(
    field: keyof CreateBookInput,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const input: CreateBookInput = {
      title: form.title.trim(),
      author: form.author.trim(),
      condition: form.condition.trim(),
      ...(form.genre?.trim()
        ? { genre: form.genre.trim() }
        : {}),
      ...(form.photoUrl?.trim()
        ? { photoUrl: form.photoUrl.trim() }
        : {}),
    };

    try {
      if (editingBook) {
        const updated = await updateBook(editingBook.id, {
          ...input,
          genre: form.genre?.trim() ?? "",
          status: formStatus,
        });

        setBooks((previous) =>
          previous.map((book) =>
            book.id === updated.id ? updated : book
          )
        );

        setSuccess("Book updated successfully.");
      } else {
        const created = await createBook(input);

        setBooks((previous) => [created, ...previous]);
        setSuccess("Book added successfully.");
      }

      resetForm();
    } catch {
      setError(
        editingBook
          ? "Unable to update this book."
          : "Unable to add this book."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book: Book) {
    if (book.status === "LOANED") return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteBook(book.id);

      setBooks((previous) =>
        previous.filter((item) => item.id !== book.id)
      );

      setSuccess("Book deleted successfully.");
    } catch {
      setError(
        "Unable to delete this book. It may have a loan history."
      );
    }
  }

  return (
    <main className="library-page">
      <div className="library-header">
        <div>
          <h1>My Library</h1>
          <p>Manage your personal book collection, {user?.name}.</p>
        </div>

        <button type="button" onClick={handleAdd}>
          Add Book
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      {showForm && (
        <section className="book-form-section">
          <h2>{editingBook ? "Edit Book" : "Add Book"}</h2>

          <form onSubmit={handleSubmit} className="book-form">
            <div>
              <label htmlFor="book-title">Title</label>
              <input
                id="book-title"
                value={form.title}
                onChange={(e) =>
                  updateField("title", e.target.value)
                }
                maxLength={200}
                required
              />
            </div>

            <div>
              <label htmlFor="book-author">Author</label>
              <input
                id="book-author"
                value={form.author}
                onChange={(e) =>
                  updateField("author", e.target.value)
                }
                maxLength={150}
                required
              />
            </div>

            <div>
              <label htmlFor="book-genre">Genre (optional)</label>
              <input
                id="book-genre"
                value={form.genre ?? ""}
                onChange={(e) =>
                  updateField("genre", e.target.value)
                }
                maxLength={100}
              />
            </div>

            <div>
              <label htmlFor="book-condition">Condition</label>
              <select
                id="book-condition"
                value={form.condition}
                onChange={(e) =>
                  updateField("condition", e.target.value)
                }
                required
              >
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Poor">Poor</option>
              </select>
            </div>

            <div>
              <label htmlFor="book-photo">Photo URL (optional)</label>
              <input
                id="book-photo"
                type="url"
                value={form.photoUrl ?? ""}
                onChange={(e) =>
                  updateField("photoUrl", e.target.value)
                }
                maxLength={2048}
                placeholder="https://example.com/book.jpg"
              />
            </div>

            {editingBook && (
              <div>
                <label htmlFor="book-status">Availability</label>
                <select
                  id="book-status"
                  value={formStatus}
                  onChange={(e) =>
                    setFormStatus(
                      e.target.value as "AVAILABLE" | "HIDDEN"
                    )
                  }
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="HIDDEN">Hidden</option>
                </select>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingBook
                    ? "Save Changes"
                    : "Add Book"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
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
              <article className="book-card" key={book.id}>
                {book.photoUrl && (
                  <img
                    src={book.photoUrl}
                    alt={`Cover of ${book.title}`}
                    loading="lazy"
                  />
                )}

                <h3>{book.title}</h3>
                <p>By {book.author}</p>
                <p>Genre: {book.genre || "Not specified"}</p>
                <p>Condition: {book.condition}</p>
                <p>
                  Status:{" "}
                  <strong>
                    {book.status === "AVAILABLE"
                      ? "Available"
                      : book.status === "LOANED"
                        ? "Loaned"
                        : "Hidden"}
                  </strong>
                </p>

                <div className="book-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(book)}
                    disabled={book.status === "LOANED"}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDelete(book)}
                    disabled={book.status === "LOANED"}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}