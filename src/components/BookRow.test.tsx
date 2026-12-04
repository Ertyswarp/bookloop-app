import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BookRow from "./BookRow";
import type { Book } from "../services/books";

afterEach(cleanup);

const book: Book = {
  id: "6b0e88b5c9eb3c8fcc75de9b",
  ownerId: "6b0e88b5c9eb3c8fcc75de99",
  title: "Dune",
  author: "Frank Herbert",
  genre: "Science-fiction",
  condition: "Bon état",
  photoUrl: null,
  status: "AVAILABLE",
  createdAt: "2026-12-01T08:00:00.000Z",
  updatedAt: "2026-12-01T08:00:00.000Z",
};

function renderRow(overrides: Partial<Book> = {}, busy = false) {
  const handlers = { onEdit: vi.fn(), onToggleVisibility: vi.fn(), onDelete: vi.fn() };
  const current = { ...book, ...overrides };
  render(<BookRow book={current} busy={busy} {...handlers} />);
  return { handlers, current };
}

describe("BookRow", () => {
  it("shows the book and its status", () => {
    renderRow();

    expect(screen.getByRole("heading", { name: "Dune" })).toBeTruthy();
    expect(screen.getByText("By Frank Herbert")).toBeTruthy();
    expect(screen.getByText("Available")).toBeTruthy();
  });

  it("passes the book to each callback", () => {
    const { handlers, current } = renderRow();

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("button", { name: "Hide" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(handlers.onEdit).toHaveBeenCalledWith(current);
    expect(handlers.onToggleVisibility).toHaveBeenCalledWith(current);
    expect(handlers.onDelete).toHaveBeenCalledWith(current);
  });

  it("offers Show for a hidden book", () => {
    renderRow({ status: "HIDDEN" });

    expect(screen.getByRole("button", { name: "Show" })).toBeTruthy();
  });

  it("disables every action while the book is loaned", () => {
    renderRow({ status: "LOANED" });

    for (const name of ["Edit", "Hide", "Delete"]) {
      expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it("warns in the console when a prop does not match its PropTypes", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    renderRow({ title: undefined as unknown as string });

    expect(error).toHaveBeenCalledWith(expect.stringContaining("book.title"));
  });
});
