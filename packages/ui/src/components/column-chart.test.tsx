import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { ColumnChart } from "./column-chart.js";

const points = [
  { label: "Mon", longLabel: "Monday", value: 12 },
  { label: "Tue", longLabel: "Tuesday", value: 30 },
  { label: "Wed", longLabel: "Wednesday", value: 0 },
  { label: "Thu", longLabel: "Thursday", value: 18 },
];

describe("ColumnChart", () => {
  it("names the figure with its title and total", () => {
    render(<ColumnChart title="Visits" points={points} />);
    expect(screen.getByRole("figure", { name: "Visits. 60 in total." })).toBeInTheDocument();
  });

  it("reads one column at a time with the arrow, Home, End, and Escape keys", async () => {
    const user = userEvent.setup();
    render(<ColumnChart title="Visits" points={points} formatValue={(value) => `${value} visits`} />);
    const plot = screen.getByRole("group", { name: /Use the left and right arrow keys/ });

    await user.tab();
    expect(plot).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Monday12 visits");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Tuesday30 visits");
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("Thursday18 visits");
    await user.keyboard("{Home}");
    expect(screen.getByRole("status")).toHaveTextContent("Monday");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("puts every value in a table", () => {
    render(<ColumnChart title="Visits" points={points} periodLabel="Day" />);
    const table = screen.getByRole("table", { name: "Visits" });
    expect(within(table).getByRole("columnheader", { name: "Day" })).toBeInTheDocument();
    expect(within(table).getByRole("rowheader", { name: "Wednesday" })).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(5);
  });

  it("stacks series, adds a legend, and lists each series in the tooltip", async () => {
    const user = userEvent.setup();
    render(
      <ColumnChart
        title="Conversations"
        series={[
          { key: "bot", label: "Answered" },
          { key: "human", label: "Handed off" },
        ]}
        points={[
          { label: "Mon", values: { bot: 8, human: 2 } },
          { label: "Tue", values: { bot: 5, human: 5 } },
        ]}
      />,
    );
    expect(screen.getByRole("figure", { name: "Conversations. 20 in total." })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Handed off" })).toBeInTheDocument();
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Answered8");
    expect(screen.getByRole("status")).toHaveTextContent("Handed off2");
  });

  it("shows the empty message when every value is zero", () => {
    render(<ColumnChart title="Visits" points={[{ label: "Mon", value: 0 }]} empty="No visits yet." />);
    expect(screen.getByText("No visits yet.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /arrow keys/ })).not.toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<ColumnChart title="Visits" points={points} />);
    await expectNoA11yViolations(container);
  });
});
