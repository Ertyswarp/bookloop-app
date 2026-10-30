import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  getAllBooks,
  getAvailableBookFilters,
  type Book,
} from "../services/books";
import { useAuth } from "../context/useAuth";
import { useNavigate } from "react-router";
import { requestLoan } from "../services/loans";

export default function BooksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [requestingBookId, setRequestingBookId] =
    useState<string | null>(null);

  const [borrowError, setBorrowError] = useState("");

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [genres, setGenres] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);



  useEffect(() => {
    let active = true;

    getAvailableBookFilters()
      .then((filters) => {
        if (!active) return;

        setGenres(filters.genres);
        setCities(filters.cities);
      })
      .catch(() => {
        if (active) {
          setError("Unable to load catalog filters.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    // Avoid sending a request after every keystroke.
    const timeoutId = window.setTimeout(() => {
      setLoading(true);
      setError("");

      void getAllBooks({
        query: search.trim() || undefined,
        genre:
          selectedGenre === "ALL"
            ? undefined
            : selectedGenre,
        location:
          selectedCity === "ALL"
            ? undefined
            : selectedCity,
      })
        .then((result) => {
          if (active) setBooks(result);
        })
        .catch(() => {
          if (active) {
            setError("Unable to load the book catalog.");
            setBooks([]);
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 300 : 0);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [search, selectedGenre, selectedCity]);


  async function handleBorrow(book: Book) {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.id === book.ownerId) {
      return;
    }

    setBorrowError("");
    setRequestingBookId(book.id);

    try {
      await requestLoan(book.id);
      navigate("/my-loans");
    } catch (error) {
      console.error("Borrow request failed:", error);

      setBorrowError(
        "Unable to request this book. It may no longer be available."
      );
    } finally {
      setRequestingBookId(null);
    }
  }


  return (
    <main className="catalog-page">
      <div className="catalog-header">
        <h1>Explore Books</h1>
        <p>
          Discover books shared by the BookLoop community.
        </p>
      </div>

      <section className="catalog-filters">
        <div>
          <label htmlFor="book-search">
            Search books
          </label>

          <input
            id="book-search"
            type="search"
            placeholder="Search by title or author..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="genre-filter">Genre</label>

          <select
            id="genre-filter"
            value={selectedGenre}
            onChange={(event) =>
              setSelectedGenre(event.target.value)
            }
          >
            <option value="ALL">All genres</option>

            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="city-filter">City</label>

          <select
            id="city-filter"
            value={selectedCity}
            onChange={(event) =>
              setSelectedCity(event.target.value)
            }
          >
            <option value="ALL">All cities</option>

            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error && <p role="alert">{error}</p>}
      {borrowError && <p role="alert">{borrowError}</p>}

      {loading ? (
        <p>Loading books...</p>
      ) : (
        <section>
          <h2>Available Books ({books.length})</h2>

          {books.length === 0 ? (
            <p>No books found. Try a different search.</p>
          ) : (
            <div className="books-grid">
              {books.map((book) => {
                const isOwner = user?.id === book.ownerId;

                return (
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
                    <p>
                      Genre: {book.genre || "Not specified"}
                    </p>
                    <p>Condition: {book.condition}</p>
                    <p>
                      Shared by: {book.owner?.name ?? "Unknown"}
                    </p>
                    <p>
                      City: {book.owner?.location || "Not specified"}
                    </p>

                    <p>
                      <strong>Available</strong>
                    </p>

                    {isOwner ? (
                      <Link to="/my-library">
                        Manage your book
                      </Link>
                    ) : user ? (
                      <button
                        type="button"
                        onClick={() => void handleBorrow(book)}
                        disabled={requestingBookId !== null}
                      >
                        {requestingBookId === book.id
                          ? "Requesting..."
                          : "Borrow Book"}
                      </button>
                    ) : (
                      <Link to="/login">
                        Log in to borrow
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}