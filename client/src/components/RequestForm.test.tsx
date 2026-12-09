import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RequestForm } from "./RequestForm";
import { api, ApiError, Book } from "../api";

const book: Book = {
  id: 7,
  title: "Clean Code",
  author: null,
  courseCode: "SWE201",
  condition: "good",
  status: "available",
  ownerId: 1,
  ownerName: "Alice",
  createdAt: "2026-12-09T00:00:00.000Z",
};

afterEach(() => vi.restoreAllMocks());

describe("RequestForm (US-04)", () => {
  it("does not call the API when the message is longer than 300 characters", async () => {
    const spy = vi.spyOn(api, "requestBook");
    render(<RequestForm book={book} onDone={() => {}} />);
    await userEvent.click(screen.getByLabelText("Message to the owner"));
    await userEvent.paste("x".repeat(301));
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(screen.getByRole("alert")).toHaveTextContent("at most 300 characters");
    expect(spy).not.toHaveBeenCalled();
  });

  it("sends the message and shows a confirmation with the owner's name", async () => {
    const spy = vi.spyOn(api, "requestBook").mockResolvedValue({
      id: 1, bookId: 7, requesterId: 2, message: "hi", status: "pending", createdAt: "",
    });
    render(<RequestForm book={book} onDone={() => {}} />);
    await userEvent.type(screen.getByLabelText("Message to the owner"), "hi");
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(spy).toHaveBeenCalledWith(7, "hi");
    expect(await screen.findByRole("status")).toHaveTextContent("Request sent to Alice");
  });

  it("shows the server's rule message, e.g. a duplicate request", async () => {
    vi.spyOn(api, "requestBook").mockRejectedValue(new ApiError("You already requested this book", 409));
    render(<RequestForm book={book} onDone={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Send request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("You already requested this book");
  });
});
