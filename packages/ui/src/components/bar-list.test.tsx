import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { BarList } from "./bar-list.js";

const items = [
  { label: "/pricing", value: 1204, href: "/pricing" },
  { label: "/docs", value: 602 },
  { label: "/blog", value: 200, note: "was 150" },
];

describe("BarList", () => {
  it("writes each value and its share of the total as text", () => {
    render(<BarList items={items} aria-label="Top pages" />);
    const rows = within(screen.getByRole("list", { name: "Top pages" })).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent("/pricing1,20460%");
    expect(rows[1]).toHaveTextContent("30%");
    expect(rows[2]).toHaveTextContent("was 150");
  });

  it("links a row with an href and sizes bars against the largest value", () => {
    const { container } = render(<BarList items={items} />);
    expect(screen.getByRole("link", { name: "/pricing" })).toHaveAttribute("href", "/pricing");
    const fills = container.querySelectorAll<HTMLElement>("[aria-hidden='true'] > div");
    expect(fills[0]?.style.width).toBe("100%");
    expect(fills[1]?.style.width).toBe("50%");
  });

  it("takes shares from an explicit total and a custom format", () => {
    render(<BarList items={[{ label: "Paid", value: 25 }]} total={100} formatValue={(value) => `${value} plans`} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("25 plans25%");
  });

  it("shows the empty message when there are no items", () => {
    render(<BarList items={[]} empty="No visits yet." />);
    expect(screen.getByText("No visits yet.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<BarList items={items} aria-label="Top pages" />);
    await expectNoA11yViolations(container);
  });
});
