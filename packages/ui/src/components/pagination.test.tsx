import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Pagination, getPageItems } from "./pagination.js";

describe("Pagination", () => {
  it("marks the current page and calls onPageChange", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={2} pageCount={5} onPageChange={onPageChange} />);

    expect(screen.getByText("2")).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("renders links when hrefFor is provided", () => {
    render(<Pagination page={2} pageCount={4} hrefFor={(page) => `/items?page=${page}`} />);
    expect(screen.getByRole("link", { name: "Go to page 3" })).toHaveAttribute(
      "href",
      "/items?page=3",
    );
  });

  it("does not offer a previous page at the start", () => {
    render(<Pagination page={1} pageCount={3} />);
    expect(screen.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
  });

  it("keeps focus on the pressed button when the page changes", async () => {
    const user = userEvent.setup();
    function Example() {
      const [page, setPage] = React.useState(1);
      return <Pagination page={page} pageCount={3} onPageChange={setPage} />;
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Go to page 2" }));
    expect(screen.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "2" })).toHaveFocus();

    // Next is spent on the last page, and still holds the focus it had.
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
  });

  it("renders links through the app's own link component", () => {
    const RouterLink = ({ href, ...props }: React.ComponentProps<"a">) => <a data-router="" href={href} {...props} />;
    render(<Pagination page={1} pageCount={3} hrefFor={(page) => `?page=${page}`} linkComponent={RouterLink} />);
    expect(screen.getByRole("link", { name: "Go to page 2" })).toHaveAttribute("data-router");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<Pagination page={4} pageCount={12} />);
    await expectNoA11yViolations(container);
  });
});

describe("getPageItems", () => {
  it("collapses long ranges around the current page", () => {
    expect(getPageItems(6, 12)).toEqual([1, "ellipsis", 5, 6, 7, "ellipsis", 12]);
  });

  it("shows every page when the range is small", () => {
    expect(getPageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});
