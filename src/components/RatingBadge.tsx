import PropTypes from "prop-types";
import { checkProps } from "../utils/propTypes";

interface RatingBadgeProps {
  rating: number | null | undefined;
  count?: number;
}

/** Reliability rating shown next to a user (SRS 3.1.4). */
export default function RatingBadge(props: RatingBadgeProps) {
  checkProps(RatingBadge.propTypes, props, "RatingBadge");

  const { rating, count } = props;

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

RatingBadge.propTypes = {
  rating: PropTypes.number,
  count: PropTypes.number,
};
