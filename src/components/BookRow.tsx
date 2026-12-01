import PropTypes from "prop-types";
import type { Book } from "../services/books";
import { bookShape, checkProps } from "../utils/propTypes";

interface BookRowProps {
  book: Book;
  onEdit: (book: Book) => void;
  onToggleVisibility: (book: Book) => void;
  onDelete: (book: Book) => void;
  busy?: boolean;
}

const STATUS_LABEL: Record<Book["status"], string> = {
  AVAILABLE: "Available",
  LOANED: "Loaned",
  HIDDEN: "Hidden",
};

/** Un livre du catalogue personnel, avec ses actions (modifier, masquer, supprimer). */
export default function BookRow(props: BookRowProps) {
  checkProps(BookRow.propTypes, props, "BookRow");

  const { book, onEdit, onToggleVisibility, onDelete, busy = false } = props;
  const loaned = book.status === "LOANED";

  return (
    <article className="book-card">
      {book.photoUrl && (
        <img src={book.photoUrl} alt={`Cover of ${book.title}`} loading="lazy" />
      )}

      <h3>{book.title}</h3>
      <p>By {book.author}</p>
      <p>Genre: {book.genre || "Not specified"}</p>
      <p>Condition: {book.condition}</p>
      <p>
        Status: <strong>{STATUS_LABEL[book.status]}</strong>
      </p>

      <div className="book-actions">
        <button type="button" onClick={() => onEdit(book)} disabled={loaned || busy}>
          Edit
        </button>

        <button
          type="button"
          onClick={() => onToggleVisibility(book)}
          disabled={loaned || busy}
        >
          {book.status === "HIDDEN" ? "Show" : "Hide"}
        </button>

        <button type="button" onClick={() => onDelete(book)} disabled={loaned || busy}>
          Delete
        </button>
      </div>
    </article>
  );
}

BookRow.propTypes = {
  book: bookShape.isRequired,
  onEdit: PropTypes.func.isRequired,
  onToggleVisibility: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  busy: PropTypes.bool,
};
