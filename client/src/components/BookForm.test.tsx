import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BookForm } from "./BookForm";

describe("BookForm (US-01)", () => {
  it("shows 'Title is required' and does not submit when the title is blank", async () => {
    const onSubmit = vi.fn();
    render(<BookForm editing={null} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Title"), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Title is required");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits all fields", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<BookForm editing={null} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Title"), "Clean Code");
    await userEvent.type(screen.getByLabelText("Author"), "Robert C. Martin");
    await userEvent.type(screen.getByLabelText("Course code"), "SWE201");
    await userEvent.selectOptions(screen.getByLabelText("Condition"), "worn");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith({
      title: "Clean Code",
      author: "Robert C. Martin",
      courseCode: "SWE201",
      condition: "worn",
    });
  });
});
