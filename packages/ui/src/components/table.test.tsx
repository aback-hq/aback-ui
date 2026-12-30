import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.js";

function Example() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Component</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>Button</TableCell>
          <TableCell>Stable</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Card</TableCell>
          <TableCell>Beta</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

describe("Table", () => {
  it("renders a table with column headers scoped to columns", () => {
    render(<Example />);

    const columnHeaders = screen.getAllByRole("columnheader");
    expect(columnHeaders).toHaveLength(2);
    for (const header of columnHeaders) {
      expect(header).toHaveAttribute("scope", "col");
    }
  });

  it("renders body rows and cells", () => {
    render(<Example />);

    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("cell", { name: "Button" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Stable" })).toBeInTheDocument();
  });

  it("is not a Tab stop while everything fits", () => {
    const { container } = render(<Example />);
    const scrollContainer = container.querySelector("[data-slot='table-container']");
    expect(scrollContainer).not.toHaveAttribute("tabindex");
    expect(scrollContainer).not.toHaveAttribute("role");
  });

  it("becomes a named region in the Tab order while it scrolls", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900);
    const { container } = render(
      <Table>
        <TableCaption>Team members</TableCaption>
        <TableBody>
          <TableRow>
            <TableCell numeric>12</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const region = await screen.findByRole("region", { name: "Team members" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("cell", { name: "12" })).toHaveClass("text-right", "tabular-nums");
    await expectNoA11yViolations(container);
  });

  it("tells unnamed tables apart by their column headers", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900);
    const { container } = render(
      <>
        <Example />
        <Table>
          <TableHeader>
            <TableRow>
              {["Event", "", "Time", "Partner", "Amount"].map((name) => (
                <TableHead key={name}>{name}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
        </Table>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>No headers</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </>,
    );
    expect(await screen.findByRole("region", { name: "Table: Component, Status" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Table: Event, Time, Partner" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Table" })).toBeInTheDocument();
    expect(container.querySelectorAll("[role='region']")).toHaveLength(3);
  });

  it("lets the consumer override the container tabindex", () => {
    const { container } = render(
      <Table containerProps={{ tabIndex: -1 }}>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );

    expect(container.querySelector("[data-slot='table-container']")).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<Example />);

    await expectNoA11yViolations(container);
  });
});
