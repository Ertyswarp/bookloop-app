interface RatingBadgeProps {
  rating: number | null | undefined;
  count?: number;
}

/** Reliability rating shown next to a user (SRS 3.1.4). */
export default function RatingBadge({ rating, count }: RatingBadgeProps) {
  if (rating == null) {
    return <span className="rating-badge rating-empty">No rating yet</span>;
  }

  const label = `Reliability rating ${rating.toFixed(1)} out of 5`;

  return (
    <span className="rating-badge" title={label} aria-label={label}>
      ★ {rating.toFixed(1)}/5
      {count !== undefined && ` (${count} review${count === 1 ? "" : "s"})`}
    </span>
  );
}
