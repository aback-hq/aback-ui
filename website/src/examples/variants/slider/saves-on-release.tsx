"use client";

import { useState } from "react";

import { Slider } from "@/components/ui/slider";

export function SliderSavesOnReleaseExample() {
  const [volume, setVolume] = useState([60]);
  const [saved, setSaved] = useState(60);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <span className="text-sm font-medium text-foreground">Notification volume</span>
      <Slider
        label="Notification volume"
        step={5}
        value={volume}
        onValueChange={setVolume}
        onValueCommit={([value]) => setSaved(value ?? 0)}
      />
      <p role="status" className="text-xs tabular-nums text-muted-foreground">
        Saved at {saved}%
      </p>
    </div>
  );
}
