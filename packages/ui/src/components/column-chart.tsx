"use client";

import * as React from "react";

import { useOverflow } from "../lib/use-overflow";
import { cn } from "../lib/utils";

export interface ColumnChartPoint {
  /** A stable key. Defaults to the label. */
  key?: string;
  /** The short axis label, such as "Nov 18". */
  label: string;
  /** The tooltip and table label, such as "Tuesday, November 18". Defaults to `label`. */
  longLabel?: string;
  /** The value of a single-series chart. */
  value?: number;
  /** The values of a stacked chart, by series key. */
  values?: Record<string, number>;
}

export interface ColumnChartSeries {
  key: string;
  label: string;
  /** Any CSS colour. Defaults to steps of the Aback Blue ramp. */
  color?: string;
}

export interface ColumnChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Names the chart for assistive technology and the table caption. */
  title: string;
  points: ColumnChartPoint[];
  /** Stacks each column from these series, bottom first, and adds a legend. */
  series?: ColumnChartSeries[];
  /** The plot height in pixels, without the axis labels. */
  height?: number;
  /** Formats values in the tooltip and table, such as `(n) => \`${n} visits\``. */
  formatValue?: (value: number) => string;
  /** Formats the y-axis ticks. Defaults to compact numbers, such as "1.2K". */
  formatTick?: (value: number) => string;
  /** Shown instead of the plot when every value is zero. */
  empty?: React.ReactNode;
  /** Adds a "View as table" disclosure with every value. */
  showTable?: boolean;
  /** Header of the table's first column. */
  periodLabel?: string;
}

const SERIES_COLORS = [
  "var(--color-primary-500)",
  "var(--color-primary-200)",
  "var(--color-primary-700)",
  "var(--color-primary-300)",
];

const AXIS_HEIGHT = 22;

const defaultFormat = (value: number) => value.toLocaleString("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const defaultTick = (value: number) => compact.format(value);

/** The smallest round number at or above `value` that splits into four even steps. */
function niceMax(value: number) {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].map((multiple) => multiple * power).find((size) => size * 4 >= value);
  return (step ?? power * 10) * 4;
}

/**
 * Columns over time: visits per day, signups per week. The plot takes focus,
 * and the left and right arrow keys (Home, End, Escape) read one column at a
 * time through a live tooltip; hovering or tapping a column does the same.
 * Every value is also in a real table under "View as table".
 */
function ColumnChart({
  title,
  points,
  series,
  height = 180,
  formatValue = defaultFormat,
  formatTick = defaultTick,
  empty = "No data in this period.",
  showTable = true,
  periodLabel = "Period",
  className,
  ...props
}: ColumnChartProps) {
  const id = React.useId();
  const [active, setActive] = React.useState<number | null>(null);
  const tableRef = React.useRef<HTMLDivElement>(null);
  const tableScrolls = useOverflow(tableRef);

  const stacks = (series ?? []).map((item, index) => ({
    ...item,
    color: item.color ?? SERIES_COLORS[index % SERIES_COLORS.length],
  }));
  const stacked = stacks.length > 0;
  const partsOf = (point: ColumnChartPoint) =>
    stacked
      ? stacks.map((item) => ({ ...item, value: Math.max(0, point.values?.[item.key] ?? 0) }))
      : [{ key: "value", label: title, color: SERIES_COLORS[0], value: Math.max(0, point.value ?? 0) }];
  const totals = points.map((point) => partsOf(point).reduce((sum, part) => sum + part.value, 0));
  const grandTotal = totals.reduce((sum, value) => sum + value, 0);
  const max = niceMax(Math.max(0, ...totals));
  const ticks = [0, max / 4, max / 2, (max * 3) / 4, max];
  const labelEvery = Math.max(1, Math.ceil(points.length / 8));
  const current = active !== null ? points[active] : undefined;

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (points.length === 0) return;
    const last = points.length - 1;
    const moves: Record<string, () => number | null> = {
      ArrowRight: () => Math.min(last, (active ?? -1) + 1),
      ArrowLeft: () => Math.max(0, (active ?? points.length) - 1),
      Home: () => 0,
      End: () => last,
      Escape: () => null,
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setActive(move());
  }

  // Keep the tooltip inside the plot: anchor it left near the start, right near the end.
  const position = active !== null && points.length > 0 ? (active + 0.5) / points.length : 0;
  const anchor = position < 0.2 ? "translate-x-0" : position > 0.8 ? "-translate-x-full" : "-translate-x-1/2";

  return (
    <figure
      data-slot="column-chart"
      aria-labelledby={`${id}-title`}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...props}
    >
      <figcaption id={`${id}-title`} className="sr-only">
        {title}. {formatValue(grandTotal)} in total.
      </figcaption>

      {grandTotal === 0 ? (
        <div
          data-slot="column-chart-empty"
          className="flex items-center justify-center border border-dashed border-border px-4 text-center text-sm text-muted-foreground"
          style={{ height: height + AXIS_HEIGHT }}
        >
          {empty}
        </div>
      ) : (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
          <div aria-hidden="true" className="relative" style={{ height: height + AXIS_HEIGHT }}>
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-0 block translate-y-1/2 text-right text-[11px] leading-none text-muted-foreground tabular-nums"
                style={{ bottom: AXIS_HEIGHT + (tick / max) * height }}
              >
                {formatTick(tick)}
              </span>
            ))}
            {/* Reserves the widest tick's width for the axis column. */}
            <span className="invisible block text-[11px] leading-none tabular-nums">{formatTick(max)}</span>
          </div>

          <div className="relative" style={{ height: height + AXIS_HEIGHT }}>
            {ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden="true"
                className={cn("absolute inset-x-0 border-t", tick === 0 ? "border-border" : "border-border/60 border-dashed")}
                style={{ bottom: AXIS_HEIGHT + (tick / max) * height }}
              />
            ))}

            <div
              role="group"
              tabIndex={0}
              aria-label={`${title}. Use the left and right arrow keys to read each value.`}
              onKeyDown={onKeyDown}
              onBlur={() => setActive(null)}
              onMouseLeave={() => setActive(null)}
              className="absolute inset-x-0 top-0 flex items-end gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              style={{ height }}
            >
              {points.map((point, index) => {
                const parts = partsOf(point);
                return (
                  <div
                    key={point.key ?? point.label}
                    aria-hidden="true"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => setActive(index)}
                    className="relative flex h-full min-w-0 flex-1 flex-col-reverse"
                  >
                    {parts.map((part) =>
                      part.value > 0 ? (
                        <div
                          key={part.key}
                          className={cn(
                            "w-full shrink-0 transition-opacity duration-150 motion-reduce:transition-none",
                            active !== null && active !== index && "opacity-40",
                          )}
                          style={{
                            backgroundColor: part.color,
                            height: `max(2px, ${(part.value / max) * 100}%)`,
                          }}
                        />
                      ) : null,
                    )}
                    {index % labelEvery === 0 ? (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] leading-none text-muted-foreground"
                        style={{ top: height + 8 }}
                      >
                        {point.label}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {current && active !== null ? (
              <div
                role="status"
                data-slot="column-chart-tooltip"
                className={cn(
                  "pointer-events-none absolute z-10 min-w-28 border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg",
                  anchor,
                )}
                style={{
                  left: `${position * 100}%`,
                  bottom: AXIS_HEIGHT + Math.min(height - 12, ((totals[active] ?? 0) / max) * height) + 8,
                }}
              >
                <span className="block text-muted-foreground">{current.longLabel ?? current.label}</span>
                {stacked ? (
                  <span className="mt-1 flex flex-col gap-0.5">
                    {partsOf(current).map((part) => (
                      <span key={part.key} className="flex items-center gap-1.5">
                        <span aria-hidden="true" className="size-2 shrink-0" style={{ backgroundColor: part.color }} />
                        {part.label}
                        <span className="ml-auto pl-3 font-semibold tabular-nums">{formatValue(part.value)}</span>
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="font-semibold tabular-nums">{formatValue(totals[active] ?? 0)}</span>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {stacked ? (
        <ul aria-hidden="true" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {stacks.map((item) => (
            <li key={item.key} className="inline-flex items-center gap-1.5">
              <span className="size-2.5" style={{ backgroundColor: item.color }} />
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}

      {showTable ? (
        <details data-slot="column-chart-table" className="text-sm">
          <summary className="w-fit cursor-pointer text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus-ring">
            View as table
          </summary>
          <div
            ref={tableRef}
            {...(tableScrolls ? { tabIndex: 0, role: "region", "aria-label": `${title}, as a table` } : {})}
            className="mt-2 max-h-64 overflow-auto border border-border outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">{title}</caption>
              <thead className="sticky top-0 bg-muted">
                <tr>
                  <th scope="col" className="px-3 py-1.5 text-left text-xs font-medium text-foreground">
                    {periodLabel}
                  </th>
                  {(stacked ? stacks : [{ key: "value", label: "Value" }]).map((item) => (
                    <th key={item.key} scope="col" className="px-3 py-1.5 text-right text-xs font-medium text-foreground">
                      {item.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {points.map((point) => (
                  <tr key={point.key ?? point.label} className="border-t border-border">
                    <th scope="row" className="px-3 py-1 text-left font-normal text-foreground">
                      {point.longLabel ?? point.label}
                    </th>
                    {partsOf(point).map((part) => (
                      <td key={part.key} className="px-3 py-1 text-right text-foreground tabular-nums">
                        {formatValue(part.value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}
    </figure>
  );
}

export { ColumnChart };
