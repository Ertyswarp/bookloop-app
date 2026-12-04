import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BookForm from "./BookForm";
import type { Book } from "../services/books";

afterEach(cleanup);

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("BookForm (controlled form)", () => {
  it("sends the trimmed values when a book is added", () => {
    const onSubmit = vi.fn();
    render(<BookForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    type("Title", "  Le Petit Prince ");
    type("Author", "Saint-Exupéry");
    fireEvent.click(screen.getByRole("button", { name: "Add Book" }));

    expect(onSubmit).toHaveBeenCalledWith(
      { title: "Le Petit Prince", author: "Saint-Exupéry", condition: "Good" },
      "AVAILABLE"
    );
  });

  it("is pre-filled to edit a book and can hide it", () => {
    const book: Book = {
      id: "b1",
      ownerId: "u1",
      title: "1984",
      author: "George Orwell",
      genre: "Roman",
      condition: "Fair",
      photoUrl: null,
      status: "AVAILABLE",
      createdAt: "",
      updatedAt: "",
    };
    const onSubmit = vi.fn();
    render(<BookForm book={book} onSubmit={onSubmit} onCancel={vi.fn()} />);

    expect((screen.getByLabelText("Title") as HTMLInputElement).value).toBe("1984");

    type("Availability", "HIDDEN");
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(onSubmit).toHaveBeenCalledWith(
      { title: "1984", author: "George Orwell", condition: "Fair", genre: "Roman" },
      "HIDDEN"
    );
  });

  it("disables the buttons while saving and calls onCancel", () => {
    const onCancel = vi.fn();
    const { rerender } = render(<BookForm onSubmit={vi.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();

    rerender(<BookForm saving onSubmit={vi.fn()} onCancel={onCancel} />);
    expect((screen.getByRole("button", { name: "Saving..." }) as HTMLButtonElement).disabled).toBe(true);
  });
});
