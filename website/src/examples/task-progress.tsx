"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { TaskProgress, type TaskProgressStatus } from "@/components/ui/task-progress";

const TICK_MS = 250;
/** Reading the file takes this long, and its length is not known. */
const READING_MS = 2000;
const TOTAL_MB = 148;

export function TaskProgressExample() {
  const [status, setStatus] = useState<TaskProgressStatus>("running");
  const [elapsed, setElapsed] = useState(0);

  const working = Math.max(0, elapsed - READING_MS);
  const value = elapsed < READING_MS ? undefined : Math.min(100, working / 100);

  useEffect(() => {
    if (status !== "running") return;
    if (value === 100) {
      const timer = setTimeout(() => setStatus("done"), TICK_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setElapsed((current) => current + TICK_MS), TICK_MS);
    return () => clearTimeout(timer);
  }, [status, value, elapsed]);

  function restart() {
    setElapsed(0);
    setStatus("running");
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TaskProgress
        title="Compressing holiday.mp4"
        status={status}
        stage={value === undefined ? "Reading the file" : value < 85 ? "Encoding video" : "Writing the file"}
        value={value}
        detail={
          status === "done"
            ? `${TOTAL_MB} MB is now 41 MB`
            : value === undefined
              ? "Finding out how long it is"
              : `${Math.round((TOTAL_MB * value) / 100)} of ${TOTAL_MB} MB`
        }
        elapsed={elapsed}
        error="There is not enough free space for the new file. Free up 41 MB and try again."
        onCancel={() => setStatus("cancelled")}
        onRetry={restart}
      />

      <div className="flex flex-wrap items-center gap-2">
        {status === "running" ? (
          <Button type="button" variant="outline" size="sm" onClick={() => setStatus("error")}>
            Make it fail
          </Button>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={restart}>
            Start over
          </Button>
        )}
        <p className="text-xs text-muted-foreground">Example data. Nothing is compressed.</p>
      </div>
    </div>
  );
}
