"use client";

import * as React from "react";

import { cn } from "../lib/utils";

/** The bar fills, then fades. Matches the transition on the bar below. */
const FINISH_MS = 500;
/** How long the bar has been showing before a screen reader hears about it. */
const ANNOUNCE_AFTER_MS = 1000;
/** Two frames, so there is always a drawn start for the bar to ease from. */
const MIN_DELAY_MS = 32;

type Phase = "idle" | "running" | "slow" | "done";

// Slower and slower toward 90%, because nobody knows how long is left.
const runningClass =
  "scale-x-90 transition-[scale] duration-[10s] ease-[cubic-bezier(0.08,0.8,0.2,1)] motion-reduce:scale-x-100 motion-reduce:opacity-60 motion-reduce:transition-none";

const barClass: Record<Phase, string> = {
  idle: "scale-x-0 opacity-0",
  running: runningClass,
  slow: runningClass,
  done: "scale-x-100 opacity-0 [transition:scale_200ms_ease-out,opacity_300ms_ease-in_200ms] motion-reduce:transition-none",
};

export interface NavProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** A page is loading. Pass your router's own pending state. */
  active: boolean;
  /** Milliseconds to wait before the bar shows, so a quick page change shows nothing. */
  delay?: number;
  /** Names the bar, and is announced once when a page is slow to load. */
  label?: string;
}

/**
 * A thin bar along the top of the window while the next page loads. It does
 * not know about your router: pass `active` from it. The bar waits a moment
 * before it shows, eases toward 90%, then fills and fades when the page is in.
 * Under reduced motion it stands still.
 */
function NavProgress({
  active,
  delay = 150,
  label = "Loading page",
  className,
  ...props
}: NavProgressProps) {
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [wasActive, setWasActive] = React.useState(active);
  const loading = phase === "running" || phase === "slow";

  // Derived during render, not in an effect. A new page always starts the bar
  // from the left, even while the last one is still fading.
  if (active !== wasActive) {
    setWasActive(active);
    setPhase(!active && loading ? "done" : "idle");
  }

  // One timer at a time: each phase knows what comes next and when.
  React.useEffect(() => {
    let next: Phase;
    let wait: number;
    if (phase === "idle" && active) [next, wait] = ["running", Math.max(delay, MIN_DELAY_MS)];
    else if (phase === "running") [next, wait] = ["slow", ANNOUNCE_AFTER_MS];
    else if (phase === "done") [next, wait] = ["idle", FINISH_MS];
    else return;
    const timer = setTimeout(() => setPhase(next), wait);
    return () => clearTimeout(timer);
  }, [active, delay, phase]);

  return (
    <div
      data-slot="nav-progress"
      data-state={phase === "slow" ? "running" : phase}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top,0px)] z-[100] h-0.5 print:hidden",
        className,
      )}
      {...props}
    >
      {/* No value: how much is left is not known, and the bar does not claim to. */}
      <div
        {...(loading ? { role: "progressbar", "aria-label": label } : { "aria-hidden": true })}
        className="h-full overflow-hidden"
      >
        <div
          data-slot="nav-progress-bar"
          className={cn(
            "h-full origin-left bg-primary forced-color-adjust-none forced-colors:bg-[Highlight] rtl:origin-right",
            barClass[phase],
          )}
        />
      </div>
      {/* Only a slow page is worth interrupting for. The new page announces itself. */}
      <span role="status" className="sr-only">
        {phase === "slow" ? label : ""}
      </span>
    </div>
  );
}

export { NavProgress };
