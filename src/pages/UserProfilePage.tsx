import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getPublicUser, type PublicUser } from "../services/users";
import { getErrorMessage } from "../services/errorMessages";
import { useAuth } from "../context/useAuth";
import RatingBadge from "../components/RatingBadge";
import ReportButton from "../components/ReportButton";

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;

    // The route remounts this page per user id (key), so state starts fresh.
    getPublicUser(id)
      .then((result) => {
        if (active) setUser(result);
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
  }, [id]);

  if (loading) {
    return <main className="library-page"><p>Loading profile...</p></main>;
  }

  if (error || !user) {
    return (
      <main className="library-page">
        <p role="alert">{error || "User not found."}</p>
        <Link to="/books">Back to books</Link>
      </main>
    );
  }

  const isMe = currentUser?.id === user.id;

  return (
    <main className="library-page">
      <h1>{user.name}</h1>
      <p>
        <RatingBadge rating={user.ratingAvg} count={user.reviewCount} />
      </p>
      <p>City: {user.location || "Not specified"}</p>
      <p>
        Member since {new Date(user.createdAt).toLocaleDateString()} ·{" "}
        {user.loansAsLender} loan{user.loansAsLender === 1 ? "" : "s"} as lender
      </p>

      {currentUser && !isMe && (
        <ReportButton targetUserId={user.id} label="Report this user" />
      )}

      <section>
        <h2>Available books ({user.books.length})</h2>
        {user.books.length === 0 ? (
          <p>No books available right now.</p>
        ) : (
          <ul>
            {user.books.map((book) => (
              <li key={book.id}>
                <strong>{book.title}</strong> — {book.author}
                {book.genre && ` · ${book.genre}`} · {book.condition}
              </li>
            ))}
          </ul>
        )}
        <Link to="/books">Browse the catalog</Link>
      </section>

      <section>
        <h2>Reviews received</h2>
        {user.reviewsReceived.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <ul className="review-list">
            {user.reviewsReceived.map((review) => (
              <li key={review.id}>
                <strong>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</strong>{" "}
                by {review.author.name} on{" "}
                {new Date(review.createdAt).toLocaleDateString()}
                {review.comment && <p>“{review.comment}”</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
