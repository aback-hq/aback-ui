import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { LineChart, Sparkline, type LineChartPoint } from "./line-chart.js";

const points: LineChartPoint[] = [
  { label: "Mon", longLabel: "Monday", value: 12 },
  { label: "Tue", longLabel: "Tuesday", value: 30 },
  { label: "Wed", longLabel: "Wednesday", value: null },
  { label: "Thu", longLabel: "Thursday", value: 24 },
  { label: "Fri", longLabel: "Friday", value: 18 },
];

const series = [
  { key: "now", label: "This week" },
  { key: "before", label: "Last week", dashed: true },
];
const compared: LineChartPoint[] = [
  { label: "Mon", values: { now: 8, before: 2 } },
  { label: "Tue", values: { now: 5, before: 5 } },
  { label: "Wed", values: { now: 9 } },
];

const plot = () => screen.getByRole("group", { name: /arrow keys/ });
const line = (container: HTMLElement, index = 0) =>
  container.querySelectorAll("[data-slot=line-chart-line]")[index]!.getAttribute("d")!;
/** The y-axis labels, without the invisible copies that hold the width. */
const ticks = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("[style*='top'].right-0"), (tick) => tick.textContent);

/** jsdom lays nothing out, so the plot says it is 400 pixels wide. */
function widen() {
  vi.spyOn(plot(), "getBoundingClientRect").mockReturnValue({ left: 100, width: 400 } as DOMRect);
}

describe("LineChart", () => {
  it("names the figure with its title and where the line starts and ends", () => {
    render(<LineChart title="Visits" points={points} />);
    expect(screen.getByRole("figure", { name: "Visits. From 12 to 18." })).toBeInTheDocument();
  });

  it("reads one point at a time with the arrow, Home, End, and Escape keys", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Visits" points={points} formatValue={(value) => `${value} visits`} />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    await user.tab();
    expect(plot()).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(status).toHaveTextContent("Monday: 12 visits");
    expect(container.querySelector("[data-slot=line-chart-crosshair]")).toHaveStyle({ left: "0%" });
    await user.keyboard("{ArrowLeft}");
    expect(status).toHaveTextContent("Monday");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(status).toHaveTextContent("Wednesday: No data");
    await user.keyboard("{End}");
    expect(status).toHaveTextContent("Friday: 18 visits");
    await user.keyboard("{ArrowRight}");
    expect(status).toHaveTextContent("Friday");
    await user.keyboard("{Home}");
    expect(status).toHaveTextContent("Monday");
    await user.keyboard("{Escape}");
    expect(status).toBeEmptyDOMElement();
    expect(container.querySelector("[data-slot=line-chart-tooltip]")).toBeNull();
  });

  it("starts from the end with the left arrow, and forgets its place when focus leaves", async () => {
    const user = userEvent.setup();
    render(<LineChart title="Visits" points={points} showTable={false} />);
    await user.tab();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("status")).toHaveTextContent("Friday");
    await user.tab();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("leaves the browser's Back key and an unused Escape alone", () => {
    render(<LineChart title="Visits" points={points} />);
    // fireEvent returns false when the default was prevented.
    expect(fireEvent.keyDown(plot(), { key: "ArrowLeft", altKey: true })).toBe(true);
    expect(fireEvent.keyDown(plot(), { key: "Escape" })).toBe(true);
    expect(fireEvent.keyDown(plot(), { key: "ArrowRight" })).toBe(false);
    expect(fireEvent.keyDown(plot(), { key: "Escape" })).toBe(false);
  });

  it("finds the nearest point under the pointer, and on a tap", () => {
    render(<LineChart title="Visits" points={points} />);
    widen();
    // Five points over 400px, so one every 100px. 100 is the left edge.
    fireEvent.mouseMove(plot(), { clientX: 190 });
    expect(screen.getByRole("status")).toHaveTextContent("Tuesday: 30");
    fireEvent.mouseMove(plot(), { clientX: 460 });
    expect(screen.getByRole("status")).toHaveTextContent("Friday: 18");
    fireEvent.mouseLeave(plot());
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    fireEvent.click(plot(), { clientX: 40 });
    expect(screen.getByRole("status")).toHaveTextContent("Monday: 12");
  });

  it("keeps the tooltip on the side with more room, and inside the plot", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Visits" points={points} />);
    const tooltip = () => container.querySelector<HTMLElement>("[data-slot=line-chart-tooltip]")!;
    await user.tab();
    await user.keyboard("{Home}");
    expect(tooltip().parentElement).not.toHaveClass("flex-row-reverse");
    expect(tooltip().previousElementSibling).toHaveStyle({ flexBasis: "calc(0% + 10px)" });
    await user.keyboard("{End}{ArrowLeft}");
    expect(tooltip().parentElement).toHaveClass("flex-row-reverse");
    expect(tooltip().previousElementSibling).toHaveStyle({ flexBasis: "calc(25% + 10px)" });
    expect(tooltip()).toHaveClass("max-w-full");
  });

  it("breaks the line at a gap instead of drawing through it or dropping to zero", () => {
    const { container } = render(<LineChart title="Visits" points={points} />);
    expect(line(container)).toBe("M0 60L25 0M75 20L100 40");
  });

  it("marks a point with a gap on both sides, which a line cannot show", () => {
    const { container } = render(
      <LineChart title="Visits" points={[null, 4, null].map((value, index) => ({ label: `${index}`, value }))} />,
    );
    expect(line(container)).toBe("");
    const markers = container.querySelectorAll<HTMLElement>("[data-slot=line-chart-marker]");
    expect(markers).toHaveLength(1);
    expect(markers[0]).toHaveStyle({ left: "50%", top: "0%" });
  });

  it("draws one line for each series, told apart by more than colour", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Orders" points={compared} series={series} />);
    expect(screen.getByRole("figure", { name: "Orders. This week from 8 to 9. Last week from 2 to 5." })).toBeInTheDocument();

    const lines = Array.from(container.querySelectorAll("[data-slot=line-chart-line]"));
    // The comparison is dashed and drawn first, underneath.
    expect(lines.map((item) => item.getAttribute("stroke-dasharray"))).toEqual(["6 4", null]);
    expect(lines.map((item) => item.getAttribute("stroke"))).toEqual(["var(--color-chart-2)", "var(--color-chart-1)"]);
    const shapes = new Set(
      Array.from(container.querySelectorAll("[data-slot=line-chart-marker] path"), (path) => path.getAttribute("d")),
    );
    expect(shapes.size).toBe(2);
    expect(container.querySelector("[data-slot=line-chart-legend]")).toHaveTextContent("This weekLast week");

    await user.tab();
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("Wed: This week 9, Last week No data");
  });

  it("gives every series its own colour and shape, even past the last token", () => {
    const many = Array.from({ length: 10 }, (_, index) => ({ key: `s${index}`, label: `Series ${index}` }));
    const { container } = render(
      <LineChart title="Many" series={many} points={[{ label: "A", values: Object.fromEntries(many.map((item) => [item.key, 1])) }]} />,
    );
    const looks = Array.from(
      container.querySelectorAll("[data-slot=line-chart-marker] path"),
      (path) => `${path.getAttribute("fill")} ${path.getAttribute("d")}`,
    );
    expect(new Set(looks).size).toBe(10);
  });

  it("tints the area down to zero, but not under a comparison", () => {
    const { container } = render(<LineChart title="Orders" points={compared} series={series} area />);
    const areas = container.querySelectorAll("[data-slot=line-chart-area]");
    expect(areas).toHaveLength(1);
    expect(areas[0]!.getAttribute("d")).toMatch(/^M0 100L.*L100 100Z$/);
  });

  it("puts zero inside the axis when values are negative", () => {
    const { container } = render(
      <LineChart title="Balance" area points={[-20, 30].map((value) => ({ label: `${value}`, value }))} />,
    );
    expect(ticks(container)).toEqual(["-20", "0", "20", "40"]);
    // The area closes on zero, not on the bottom of the plot.
    expect(container.querySelector("[data-slot=line-chart-area]")!.getAttribute("d")).toBe("M0 66.667L0 100L100 16.667L100 66.667Z");
  });

  it("can fit the axis to the values", () => {
    const rating = [1510, 1525, 1540].map((value) => ({ label: `${value}`, value }));
    const { container, rerender } = render(<LineChart title="Rating" points={rating} formatTick={String} />);
    expect(ticks(container)[0]).toBe("0");
    rerender(<LineChart title="Rating" points={rating} formatTick={String} startAtZero={false} />);
    expect(ticks(container)).toEqual(["1510", "1520", "1530", "1540"]);
  });

  it.each([
    { values: [5, 5, 5], startAtZero: false, expected: ["4", "5", "6"] },
    { values: [0, 0], startAtZero: true, expected: ["0", "1", "2", "3", "4"] },
    { values: [-5, -5], startAtZero: false, expected: ["-6", "-5", "-4"] },
    { values: [7], startAtZero: true, expected: ["0", "2", "4", "6", "8"] },
    { values: [0.1, 0.3], startAtZero: true, expected: ["0", "0.1", "0.2", "0.3"] },
    { values: [1000, 2000], startAtZero: false, expected: ["1K", "1.25K", "1.5K", "1.75K", "2K"] },
    { values: [3, 10], startAtZero: true, expected: ["0", "5", "10"] },
  ])("writes round ticks for $values", ({ values, startAtZero, expected }) => {
    const { container } = render(
      <LineChart title="Flat" startAtZero={startAtZero} points={values.map((value, index) => ({ label: `${index}`, value }))} />,
    );
    expect(ticks(container)).toEqual(expected);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("draws one point in the middle and reads it", async () => {
    const user = userEvent.setup();
    const { container } = render(<LineChart title="Visits" points={[{ label: "Mon", value: 3 }]} />);
    expect(screen.getByRole("figure", { name: "Visits. 3." })).toBeInTheDocument();
    expect(container.querySelector("[data-slot=line-chart-marker]")).toHaveStyle({ left: "50%" });
    await user.tab();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Mon: 3");
  });

  it("copes with 400 points, some with the same label, and keeps the axis readable", () => {
    const many = Array.from({ length: 400 }, (_, index) => ({ label: `Day ${index % 7}`, value: index % 50 }));
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<LineChart title="Visits" points={many} />);
    const labels = container.querySelectorAll("[data-slot=line-chart-plot] ~ span");
    expect(labels.length).toBeLessThanOrEqual(8);
    expect(labels[labels.length - 1]).toHaveStyle({ left: "100%" });
    expect(screen.getAllByRole("row")).toHaveLength(401);
    expect(errors).not.toHaveBeenCalled();
  });

  it("shows the empty message only when nothing was measured", () => {
    const { rerender } = render(<LineChart title="Visits" points={[]} empty="No visits yet." />);
    expect(screen.getByText("No visits yet.")).toBeInTheDocument();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    rerender(<LineChart title="Visits" points={[{ label: "Mon", value: Number.NaN }]} empty="No visits yet." />);
    expect(screen.getByText("No visits yet.")).toBeInTheDocument();
    // A quiet week is still a week.
    rerender(<LineChart title="Visits" points={[{ label: "Mon", value: 0 }]} empty="No visits yet." />);
    expect(screen.queryByText("No visits yet.")).not.toBeInTheDocument();
  });

  it("does not lose its place past the end when the points change", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<LineChart title="Visits" points={points} />);
    await user.tab();
    await user.keyboard("{End}");
    rerender(<LineChart title="Visits" points={points.slice(0, 2)} />);
    expect(screen.getByRole("status")).toHaveTextContent("Tuesday: 30");
  });

  it("puts every value in a table, gaps included", () => {
    render(<LineChart title="Visits" points={points} periodLabel="Day" valueLabel="Visits a day" tableLabel="Numbers" />);
    const table = screen.getByRole("table", { name: "Visits" });
    expect(screen.getByText("Numbers")).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Day" })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: "Visits a day" })).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: "Wednesday No data" })).toBeInTheDocument();
    expect(within(table).getAllByRole("row")).toHaveLength(6);
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <>
        <LineChart title="Visits" points={points} />
        <LineChart title="Orders" points={compared} series={series} area />
        <LineChart title="Nothing" points={[]} />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});

describe("Sparkline", () => {
  it.each([
    [[12, 30, 48], "Trend: 12 to 48, up 300%"],
    [[48, 12], "Trend: 48 to 12, down 75%"],
    [[7, 9, 7], "Trend: 7 to 7, no change"],
    [[1000, 1001], "Trend: 1,000 to 1,001, up less than 1%"],
    [[0, 5], "Trend: 0 to 5, up"],
    [[-4, 5], "Trend: -4 to 5, up"],
    [[null, 3, null, 6, null], "Trend: 3 to 6, up 100%"],
    [[5], "5"],
    [[], "No data"],
  ])("says what %j shows", (values, expected) => {
    const { container } = render(<Sparkline label="Visitors" values={values} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(`Visitors. ${expected}`);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it("fills its own range, and runs a flat line through the middle", () => {
    const { container, rerender } = render(<Sparkline label="Visitors" values={[12, 30, 48]} />);
    const path = () => container.querySelector("[data-slot=sparkline-line]")!.getAttribute("d");
    expect(path()).toBe("M0 100L50 50L100 0");
    rerender(<Sparkline label="Visitors" values={[4, 4]} />);
    expect(path()).toBe("M0 50L100 50");
  });

  it("takes a tone, a size, and a summary in another language", () => {
    render(
      <Sparkline label="Visiteurs" values={[1, 2]} tone="success" className="h-8 w-40" summary="De 1 à 2, en hausse" />,
    );
    const image = screen.getByRole("img", { name: "Visiteurs. De 1 à 2, en hausse" });
    expect(image).toHaveClass("text-success", "h-8", "w-40");
    expect(image).not.toHaveClass("h-6");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<Sparkline label="Visitors" values={[1, 2, null, 3]} area />);
    await expectNoA11yViolations(container);
  });
});
