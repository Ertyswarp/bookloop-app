import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import RatingBadge from "./RatingBadge";

afterEach(cleanup);

describe("RatingBadge", () => {
  it("says so when the user has no rating yet", () => {
    render(<RatingBadge rating={null} />);

    expect(screen.getByText("No rating yet")).toBeTruthy();
  });

  it("shows the rating out of 5 with one decimal", () => {
    render(<RatingBadge rating={4.25} />);

    expect(screen.getByLabelText("Reliability rating 4.3 out of 5").textContent).toBe("★ 4.3/5");
  });

  it("adds the number of reviews, singular or plural", () => {
    const { rerender } = render(<RatingBadge rating={5} count={1} />);
    expect(screen.getByText("★ 5.0/5 (1 review)")).toBeTruthy();

    rerender(<RatingBadge rating={3.5} count={4} />);
    expect(screen.getByText("★ 3.5/5 (4 reviews)")).toBeTruthy();
  });
});
