import { useState, type FormEvent } from "react";
import PropTypes from "prop-types";
import type { Book, CreateBookInput } from "../services/books";
import { bookShape, checkProps } from "../utils/propTypes";

type Visibility = "AVAILABLE" | "HIDDEN";

interface BookFormProps {
  /** Livre à modifier ; absent pour un ajout. */
  book?: Book | null;
  saving?: boolean;
  onSubmit: (input: CreateBookInput, status: Visibility) => void;
  onCancel: () => void;
}

const CONDITIONS = ["Like New", "Good", "Fair", "Poor"];

/** Formulaire contrôlé d'ajout ou de modification d'un livre (TP8). */
export default function BookForm(props: BookFormProps) {
  checkProps(BookForm.propTypes, props, "BookForm");

  const { book = null, saving = false, onSubmit, onCancel } = props;

  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [genre, setGenre] = useState(book?.genre ?? "");
  const [condition, setCondition] = useState(book?.condition ?? "Good");
  const [photoUrl, setPhotoUrl] = useState(book?.photoUrl ?? "");
  const [status, setStatus] = useState<Visibility>(
    book?.status === "HIDDEN" ? "HIDDEN" : "AVAILABLE"
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    onSubmit(
      {
        title: title.trim(),
        author: author.trim(),
        condition: condition.trim(),
        // En modification, une chaîne vide efface le genre ; en ajout, on l'omet.
        ...(genre.trim() || book ? { genre: genre.trim() } : {}),
        ...(photoUrl.trim() ? { photoUrl: photoUrl.trim() } : {}),
      },
      status
    );
  }

  return (
    <section className="book-form-section">
      <h2>{book ? "Edit Book" : "Add Book"}</h2>

      <form onSubmit={handleSubmit} className="book-form">
        <div>
          <label htmlFor="book-title">Title</label>
          <input
            id="book-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
            required
          />
        </div>

        <div>
          <label htmlFor="book-author">Author</label>
          <input
            id="book-author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label htmlFor="book-genre">Genre (optional)</label>
          <input
            id="book-genre"
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            maxLength={100}
          />
        </div>

        <div>
          <label htmlFor="book-condition">Condition</label>
          <select
            id="book-condition"
            value={condition}
            onChange={(event) => setCondition(event.target.value)}
            required
          >
            {[...new Set([...CONDITIONS, condition])].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="book-photo">Photo URL (optional)</label>
          <input
            id="book-photo"
            type="url"
            value={photoUrl}
            onChange={(event) => setPhotoUrl(event.target.value)}
            maxLength={2048}
            placeholder="https://example.com/book.jpg"
          />
        </div>

        {book && (
          <div>
            <label htmlFor="book-status">Availability</label>
            <select
              id="book-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as Visibility)}
            >
              <option value="AVAILABLE">Available</option>
              <option value="HIDDEN">Hidden</option>
            </select>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : book ? "Save Changes" : "Add Book"}
          </button>

          <button type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

BookForm.propTypes = {
  book: bookShape,
  saving: PropTypes.bool,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};
