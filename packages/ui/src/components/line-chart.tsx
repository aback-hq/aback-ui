"use client";

import * as React from "react";

import { useOverflow } from "../lib/use-overflow";
import { cn } from "../lib/utils";

export interface LineChartPoint {
  /** A stable key. Defaults to the point's position. */
  key?: string;
  /** The short axis label, such as "Nov 18". */
  label: string;
  /** The tooltip and table label, such as "Tuesday, November 18". Defaults to `label`. */
  longLabel?: string;
  /** The value of a single-series chart. `null` or nothing leaves a gap in the line. */
  value?: number | null;
  /** The values of a chart with `series`, by series key. */
  values?: Record<string, number | null | undefined>;
}

export interface LineChartSeries {
  key: string;
  label: string;
  /** Any CSS colour. Defaults to the chart tokens, in order. */
  color?: string;
  /** Draws a dashed line, for a comparison such as the previous period. */
  dashed?: boolean;
}

export interface LineChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Names the chart for assistive technology and the table caption. */
  title: string;
  points: LineChartPoint[];
  /** Draws one line for each series, and adds a legend for two or more. */
  series?: LineChartSeries[];
  /** Tints the area between each solid line and zero. */
  area?: boolean;
  /** The plot height in pixels, without the axis labels. */
  height?: number;
  /**
   * Starts the axis at zero. Turn it off when small changes in large numbers
   * matter, such as a rating around 1,500. `area` always includes zero.
   */
  startAtZero?: boolean;
  /** Formats values in the tooltip and table, such as `(n) => \`${n} visits\``. */
  formatValue?: (value: number) => string;
  /** Formats the y-axis ticks. Defaults to compact numbers, such as "1.2K". */
  formatTick?: (value: number) => string;
  /** Shown instead of the plot when no point has a value. */
  empty?: React.ReactNode;
  /** Adds a disclosure with every value in a table. */
  showTable?: boolean;
  /** Header of the table's first column. */
  periodLabel?: string;
  /** Header of the value column when there are no series. */
  valueLabel?: string;
  /** The disclosure that opens the table. */
  tableLabel?: React.ReactNode;
  /** Written where a point has no value. */
  missingLabel?: string;
  /** What the chart shows, read after its title. Defaults to where each line starts and ends. */
  summary?: string;
  /** How to read the plot, announced when it takes focus. */
  instructions?: string;
}

// Written out in full, so Tailwind finds each variable and keeps it.
const SERIES_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

// Drawn in a 10 by 10 box. Each series has a shape as well as a colour.
const SHAPES = [
  "M5 1a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z",
  "M1.5 1.5h7v7h-7Z",
  "M5 .8L9.4 8.8H.6Z",
  "M5 0L10 5L5 10L0 5Z",
  "M3.4.5h3.2v2.9h2.9v3.2H6.6v2.9H3.4V6.6H.5V3.4h2.9Z",
];

const AXIS_HEIGHT = 22;

const defaultFormat = (value: number) => value.toLocaleString("en-US");
// Enough digits that two ticks never read the same: 1.25K, not 1.3K.
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumSignificantDigits: 6 });
const defaultTick = (value: number) => compact.format(value);

interface Line {
  key: string;
  label: string;
  color: string;
  shape: string;
  dashed: boolean;
  values: (number | null)[];
}

interface Scale {
  low: number;
  high: number;
  ticks: number[];
}

const toValue = (value: number | null | undefined) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;

/** Rounds to a thousandth of a percent of the plot, which no screen can show. */
const round = (value: number) => Math.round(value * 1000) / 1000;

/** Around four even steps of a round size, reaching past both ends. */
function niceScale(values: number[], startAtZero: boolean): Scale {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    if (value < low) low = value;
    if (value > high) high = value;
  }
  if (startAtZero) {
    low = Math.min(0, low);
    high = Math.max(0, high);
  }
  if (low === high) {
    // A flat line still needs an axis: 0 to 4, or a little either side.
    const room = low === 0 ? 4 : Math.abs(low) / 10;
    if (low !== 0) low -= room;
    high += room;
  }
  const whole = values.every(Number.isInteger);
  const rough = (high - low) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const size = [1, 2, 2.5, 5, 10].map((multiple) => multiple * power).find((step) => step >= rough * 0.999);
  let step = size ?? power * 10;
  // Counts have no halves.
  if (whole && !Number.isInteger(step)) step = step < 1 ? 1 : Math.ceil(step / 5) * 5;

  const first = Math.floor(low / step + 1e-9);
  const last = Math.ceil(high / step - 1e-9);
  // toPrecision drops the dust of binary fractions, such as 0.30000000000000004.
  const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
  return { low: ticks[0]!, high: ticks[ticks.length - 1]!, ticks };
}

/** Across the plot, in percent. A single point sits in the middle. */
const xAt = (index: number, count: number) => (count > 1 ? round((index / (count - 1)) * 100) : 50);
/** Down the plot, in percent. */
const yAt = (value: number, { low, high }: Pick<Scale, "low" | "high">) =>
  round(((high - value) / (high - low)) * 100);

/** The stretches of a line between its gaps, as indexes of the first and last point. */
function stretches(values: (number | null)[]) {
  const found: [from: number, to: number][] = [];
  values.forEach((value, index) => {
    if (value === null) return;
    const current = found[found.length - 1];
    if (current && current[1] === index - 1) current[1] = index;
    else found.push([index, index]);
  });
  return found;
}

function linePath(values: (number | null)[], scale: Pick<Scale, "low" | "high">, close?: number) {
  return stretches(values)
    .filter(([from, to]) => to > from)
    .map(([from, to]) => {
      const steps = values
        .slice(from, to + 1)
        .map((value, offset) => `${xAt(from + offset, values.length)} ${yAt(value ?? 0, scale)}`)
        .join("L");
      return close === undefined
        ? `M${steps}`
        : `M${xAt(from, values.length)} ${close}L${steps}L${xAt(to, values.length)} ${close}Z`;
    })
    .join("");
}

/** Points with a gap on both sides, which a line cannot show. */
const lonePoints = (values: (number | null)[]) =>
  stretches(values)
    .filter(([from, to]) => from === to)
    .map(([from]) => from);

/** Up to eight evenly spaced labels, always with the first and the last. */
function labelledPoints(count: number) {
  const step = Math.max(1, Math.ceil((count - 1) / 7));
  const indexes: number[] = [];
  for (let index = 0; index < count; index += step) indexes.push(index);
  const last = count - 1;
  if (indexes[indexes.length - 1] !== last) {
    // Too close to the last label to sit beside it.
    if (last - indexes[indexes.length - 1]! < step / 2 + 0.5 && indexes.length > 1) indexes.pop();
    indexes.push(last);
  }
  return indexes;
}

/** A dot, square, triangle, diamond, or cross, ringed in the surface colour. */
function Marker({ line, className, ...props }: { line: Line } & React.ComponentProps<"svg">) {
  return (
    <svg aria-hidden="true" viewBox="-1.5 -1.5 13 13" className={cn("size-3 overflow-visible", className)} {...props}>
      <path
        d={line.shape}
        fill={line.color}
        stroke="var(--color-card)"
        strokeWidth={3}
        strokeLinejoin="round"
        style={{ paintOrder: "stroke" }}
      />
    </svg>
  );
}

/** The key beside a series name: a piece of its line, with its marker. */
function LineKey({ line }: { line: Line }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 10" className="h-2.5 w-5 shrink-0">
      <line
        x1={0}
        x2={20}
        y1={5}
        y2={5}
        stroke={line.color}
        strokeWidth={2}
        strokeDasharray={line.dashed ? "4 3" : undefined}
      />
      <path d={line.shape} transform="translate(6 1) scale(0.8)" fill={line.color} />
    </svg>
  );
}

interface PlotLinesProps {
  lines: Line[];
  scale: Scale;
  area: boolean;
  labelled: number[];
}

/** Everything that stays put while the crosshair moves, so moving it stays cheap. */
const PlotLines = React.memo(function PlotLines({ lines, scale, area, labelled }: PlotLinesProps) {
  const several = lines.length > 1;
  // Comparisons go underneath.
  const ordered = [...lines].sort((a, b) => Number(b.dashed) - Number(a.dashed));
  const floor = yAt(Math.min(Math.max(0, scale.low), scale.high), scale);

  return (
    <>
      {scale.ticks.map((tick) => (
        <div
          key={tick}
          aria-hidden="true"
          // Solid, because a dashed line means something here.
          className={cn("absolute inset-x-0 border-t", tick === 0 ? "border-input" : "border-border/60")}
          style={{ top: `${yAt(tick, scale)}%` }}
        />
      ))}
      <svg
        aria-hidden="true"
        // Stretched to fit whatever width there is. The strokes do not stretch with it.
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        {area
          ? ordered.map((line) =>
              line.dashed ? null : (
                <path key={line.key} data-slot="line-chart-area" d={linePath(line.values, scale, floor)} fill={line.color} fillOpacity={0.1} />
              ),
            )
          : null}
        {ordered.map((line) => (
          <path
            key={line.key}
            data-slot="line-chart-line"
            d={linePath(line.values, scale)}
            fill="none"
            stroke={line.color}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap={line.dashed ? "butt" : "round"}
            strokeDasharray={line.dashed ? "6 4" : undefined}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {ordered.map((line) => {
        const spots = new Set(lonePoints(line.values));
        // A few along each line, so it can be followed across the others without its colour.
        if (several) for (const index of labelled) if (line.values[index] !== null) spots.add(index);
        return Array.from(spots, (index) => (
          <Marker
            key={`${line.key}-${index}`}
            line={line}
            data-slot="line-chart-marker"
            className="absolute -translate-1/2"
            style={{
              left: `${xAt(index, line.values.length)}%`,
              top: `${yAt(line.values[index] ?? 0, scale)}%`,
            }}
          />
        ));
      })}
    </>
  );
});

interface DataTableProps {
  title: string;
  periodLabel: string;
  missingLabel: string;
  points: LineChartPoint[];
  lines: Line[];
  formatValue: (value: number) => string;
}

const DataTable = React.memo(function DataTable({
  title,
  periodLabel,
  missingLabel,
  points,
  lines,
  formatValue,
}: DataTableProps) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">{title}</caption>
      <thead className="sticky top-0 bg-muted">
        <tr>
          <th scope="col" className="px-3 py-1.5 text-left text-xs font-medium text-foreground">
            {periodLabel}
          </th>
          {lines.map((line) => (
            <th key={line.key} scope="col" className="px-3 py-1.5 text-right text-xs font-medium text-foreground">
              {line.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {points.map((point, index) => (
          <tr key={point.key ?? index} className="border-t border-border">
            <th scope="row" className="px-3 py-1 text-left font-normal text-foreground">
              {point.longLabel ?? point.label}
            </th>
            {lines.map((line) => {
              const value = line.values[index] ?? null;
              return (
                <td
                  key={line.key}
                  className={cn("px-3 py-1 text-right tabular-nums", value === null ? "text-muted-foreground" : "text-foreground")}
                >
                  {value === null ? missingLabel : formatValue(value)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
});

/** "From 12 to 18." for one line; "Bot from 8 to 5. Team from 2 to 9." for several. */
function describe(lines: Line[], formatValue: (value: number) => string) {
  const sentences: string[] = [];
  for (const line of lines) {
    const known = line.values.filter((value) => value !== null);
    const first = known[0];
    const last = known[known.length - 1];
    if (first === undefined || last === undefined) continue;
    const words = known.length === 1 ? formatValue(first) : `from ${formatValue(first)} to ${formatValue(last)}`;
    sentences.push(lines.length > 1 ? `${line.label} ${words}.` : `${words.slice(0, 1).toUpperCase()}${words.slice(1)}.`);
  }
  return sentences.join(" ");
}

/**
 * Lines over time: visitors a day, a rating, this month against the last. The
 * plot takes focus, and the left and right arrow keys (Home, End, Escape) move
 * a crosshair from point to point with a live tooltip; hovering or tapping
 * finds the nearest point. Every value is also in a real table. It is plain
 * SVG and HTML sized in percent, so it fits any width without measuring it.
 */
function LineChart({
  title,
  points,
  series,
  area = false,
  height = 180,
  startAtZero = true,
  formatValue = defaultFormat,
  formatTick = defaultTick,
  empty = "No data in this period.",
  showTable = true,
  periodLabel = "Period",
  valueLabel = "Value",
  tableLabel = "View as table",
  missingLabel = "No data",
  summary,
  instructions = "Use the left and right arrow keys to read each value.",
  className,
  ...props
}: LineChartProps) {
  const id = React.useId();
  const [active, setActive] = React.useState<number | null>(null);
  const tableRef = React.useRef<HTMLDivElement>(null);
  const tableScrolls = useOverflow(tableRef);

  const lines = React.useMemo<Line[]>(() => {
    const list: (LineChartSeries & { read: (point: LineChartPoint) => number | null })[] = series?.length
      ? series.map((item) => ({ ...item, read: (point) => toValue(point.values?.[item.key]) }))
      : [{ key: "value", label: valueLabel, read: (point) => toValue(point.value) }];
    return list.map((item, index) => ({
      key: item.key,
      label: item.label,
      color: item.color ?? SERIES_COLORS[index % SERIES_COLORS.length]!,
      // Past the fifth series the colours come round again, with another shape.
      shape: SHAPES[(index + Math.floor(index / SERIES_COLORS.length)) % SHAPES.length]!,
      dashed: item.dashed ?? false,
      values: points.map(item.read),
    }));
  }, [points, series, valueLabel]);

  const scale = React.useMemo(() => {
    const known = lines.flatMap((line) => line.values.filter((value) => value !== null));
    return known.length > 0 ? niceScale(known, startAtZero || area) : null;
  }, [lines, startAtZero, area]);
  const labelled = React.useMemo(() => labelledPoints(points.length), [points.length]);

  const several = lines.length > 1;
  const last = points.length - 1;
  // The points can change while one of them is being read.
  const index = active === null || last < 0 ? null : Math.min(active, last);
  const current = index === null ? undefined : points[index];

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    // Alt and the left arrow is the browser's Back.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // With nothing to hide, Escape belongs to the dialog around the chart.
    if (event.key === "Escape" && index === null) return;
    const moves: Record<string, () => number | null> = {
      ArrowRight: () => Math.min(last, (index ?? -1) + 1),
      ArrowLeft: () => Math.max(0, (index ?? points.length) - 1),
      Home: () => 0,
      End: () => last,
      Escape: () => null,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setActive(move());
  }

  function readNearest(event: React.MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0) return;
    const across = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    setActive(Math.round(across * last));
  }

  const valueText = (line: Line, at: number) => {
    const value = line.values[at] ?? null;
    return value === null ? missingLabel : formatValue(value);
  };
  const x = index === null ? 0 : xAt(index, points.length);

  return (
    <figure
      data-slot="line-chart"
      aria-labelledby={`${id}-title`}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <figcaption id={`${id}-title`} className="sr-only">
        {title}. {summary ?? describe(lines, formatValue)}
      </figcaption>

      {scale === null ? (
        <div
          data-slot="line-chart-empty"
          className="flex items-center justify-center border border-dashed border-border px-4 text-center text-sm text-muted-foreground"
          style={{ height: height + AXIS_HEIGHT }}
        >
          {empty}
        </div>
      ) : (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
          <div
            aria-hidden="true"
            className="relative text-right text-[11px] leading-none text-muted-foreground tabular-nums"
            style={{ height }}
          >
            {scale.ticks.map((tick) => (
              <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${yAt(tick, scale)}%` }}>
                {formatTick(tick)}
              </span>
            ))}
            {/* Reserves the widest tick's width for the axis column. */}
            <span className="invisible grid">
              {scale.ticks.map((tick) => (
                <span key={tick} className="[grid-area:1/1]">
                  {formatTick(tick)}
                </span>
              ))}
            </span>
          </div>

          <div className="@container relative" style={{ height: height + AXIS_HEIGHT }}>
            <div
              role="group"
              tabIndex={0}
              aria-label={`${title}. ${instructions}`}
              data-slot="line-chart-plot"
              onKeyDown={onKeyDown}
              onBlur={() => setActive(null)}
              onMouseMove={readNearest}
              onClick={readNearest}
              onMouseLeave={() => setActive(null)}
              className="absolute inset-x-0 top-0 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              style={{ height }}
            >
              <PlotLines lines={lines} scale={scale} area={area} labelled={labelled} />

              {index !== null ? (
                <>
                  <div
                    aria-hidden="true"
                    data-slot="line-chart-crosshair"
                    className="pointer-events-none absolute inset-y-0 border-l border-muted-foreground/60"
                    style={{ left: `${x}%` }}
                  />
                  {lines.map((line) => {
                    const value = line.values[index] ?? null;
                    return value === null ? null : (
                      <Marker
                        key={line.key}
                        line={line}
                        className="pointer-events-none absolute size-3.5 -translate-1/2"
                        style={{ left: `${x}%`, top: `${yAt(value, scale)}%` }}
                      />
                    );
                  })}
                </>
              ) : null}
            </div>

            {labelled.map((at, position) => {
              // On a narrow chart every other label goes, but never the first or the last.
              const narrow = position === 0 || at === last || (position % 2 === 0 && position < labelled.length - 2);
              return (
                <span
                  key={at}
                  aria-hidden="true"
                  className={cn(
                    "absolute text-[11px] leading-none whitespace-nowrap text-muted-foreground",
                    points.length === 1 || (at !== 0 && at !== last)
                      ? "-translate-x-1/2"
                      : at === last && "-translate-x-full",
                    !narrow && "hidden @md:block",
                  )}
                  style={{ left: `${xAt(at, points.length)}%`, top: height + 8 }}
                >
                  {points[at]?.label}
                </span>
              );
            })}

            {current && index !== null ? (
              // Beside the crosshair, on the side with more room. The spacer
              // gives way first, so the tooltip never leaves the plot.
              <div
                aria-hidden="true"
                dir="ltr"
                className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start", x > 50 && "flex-row-reverse")}
              >
                <span className="min-w-0 shrink" style={{ flexBasis: `calc(${x > 50 ? round(100 - x) : x}% + 10px)` }} />
                <div
                  data-slot="line-chart-tooltip"
                  className="max-w-full shrink-0 border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg"
                >
                  <span className="block text-muted-foreground">{current.longLabel ?? current.label}</span>
                  {several ? (
                    <span className="mt-1 flex flex-col gap-0.5">
                      {lines.map((line) => (
                        <span key={line.key} className="flex items-center gap-1.5">
                          <LineKey line={line} />
                          <span className="min-w-0">{line.label}</span>
                          <span className="ml-auto pl-3 font-semibold whitespace-nowrap tabular-nums">
                            {valueText(line, index)}
                          </span>
                        </span>
                      ))}
                    </span>
                  ) : (
                    <span className="font-semibold tabular-nums">{valueText(lines[0]!, index)}</span>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Mounted before there is anything to say, so the first point is announced too. */}
      <span role="status" className="sr-only">
        {current && index !== null
          ? `${current.longLabel ?? current.label}: ${
              several
                ? lines.map((line) => `${line.label} ${valueText(line, index)}`).join(", ")
                : valueText(lines[0]!, index)
            }`
          : ""}
      </span>

      {several && scale !== null ? (
        <ul
          aria-hidden="true"
          data-slot="line-chart-legend"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {lines.map((line) => (
            <li key={line.key} className="inline-flex items-center gap-1.5">
              <LineKey line={line} />
              {line.label}
            </li>
          ))}
        </ul>
      ) : null}

      {showTable && scale !== null ? (
        <details data-slot="line-chart-table" className="text-sm">
          <summary className="w-fit cursor-pointer text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus-ring">
            {tableLabel}
          </summary>
          <div
            ref={tableRef}
            {...(tableScrolls ? { tabIndex: 0, role: "region", "aria-label": title } : {})}
            className="mt-2 max-h-64 overflow-auto border border-border outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <DataTable
              title={title}
              periodLabel={periodLabel}
              missingLabel={missingLabel}
              points={points}
              lines={lines}
              formatValue={formatValue}
            />
          </div>
        </details>
      ) : null}
    </figure>
  );
}

export type SparklineTone = "brand" | "neutral" | "success" | "warning" | "danger";

const sparklineTone: Record<SparklineTone, string> = {
  brand: "text-chart-1",
  neutral: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

/** "Trend: 12 to 48, up 300%". No percentage from zero or below, where it means nothing. */
function describeTrend(values: number[], formatValue: (value: number) => string) {
  const first = values[0];
  const last = values[values.length - 1];
  if (first === undefined || last === undefined) return "No data";
  if (values.length === 1) return formatValue(first);
  const change = first > 0 ? Math.round((Math.abs(last - first) / first) * 100) : null;
  const size = change === null ? "" : change === 0 ? " less than 1%" : ` ${change.toLocaleString("en-US")}%`;
  const direction = last === first ? "no change" : `${last > first ? "up" : "down"}${size}`;
  return `Trend: ${formatValue(first)} to ${formatValue(last)}, ${direction}`;
}

export interface SparklineProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Oldest first. `null` leaves a gap. */
  values: (number | null)[];
  /** What the values are, such as "Visitors, last 30 days". Read before the trend. */
  label: string;
  /** Colours the line. Say what the colour means in the text beside it. */
  tone?: SparklineTone;
  /** Tints the space under the line. */
  area?: boolean;
  /** Formats the values in the summary. */
  formatValue?: (value: number) => string;
  /** Replaces the summary, such as "Trend: 12 to 48, up 300%", for example to translate it. */
  summary?: string;
}

/**
 * A trend the size of a word, beside a number or in a table cell. It shows
 * shape, not amounts: the line fills its own range from lowest to highest, so
 * write the value next to it. Sized by `className`, 96 by 24 pixels by default.
 */
function Sparkline({
  values,
  label,
  tone = "brand",
  area = false,
  formatValue = defaultFormat,
  summary,
  className,
  ...props
}: SparklineProps) {
  const clean = values.map(toValue);
  const known = clean.filter((value) => value !== null);
  const low = Math.min(...known);
  const high = Math.max(...known);
  // A flat line runs through the middle.
  const range = low === high ? { low: low - 1, high: high + 1 } : { low, high };
  // The latest value, and any point the line cannot reach.
  const latest = stretches(clean).at(-1)?.[1];
  const dots = latest === undefined ? [] : Array.from(new Set([...lonePoints(clean), latest]));

  return (
    <span
      role="img"
      aria-label={`${label}. ${summary ?? describeTrend(known, formatValue)}`}
      data-slot="sparkline"
      data-tone={tone}
      className={cn("inline-block h-6 w-24 shrink-0 px-0.5 py-[3px] align-middle", sparklineTone[tone], className)}
      {...props}
    >
      <span aria-hidden="true" className="relative block size-full">
        {known.length > 0 ? (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {area ? <path d={linePath(clean, range, 100)} fill="currentColor" fillOpacity={0.12} /> : null}
            <path
              data-slot="sparkline-line"
              d={linePath(clean, range)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : (
          <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-input" />
        )}
        {dots.map((index) => (
          <svg
            key={index}
            viewBox="0 0 10 10"
            className="absolute size-1 -translate-1/2 overflow-visible"
            style={{ left: `${xAt(index, clean.length)}%`, top: `${yAt(clean[index] ?? 0, range)}%` }}
          >
            <circle cx={5} cy={5} r={5} fill="currentColor" />
          </svg>
        ))}
      </span>
    </span>
  );
}

export { LineChart, Sparkline };
