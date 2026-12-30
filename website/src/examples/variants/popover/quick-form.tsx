"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function PopoverQuickFormExample() {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState("500");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGoal(String(new FormData(event.currentTarget).get("goal")));
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">Monthly goal: {goal} orders</Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="Change the monthly goal">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Orders per month">
            <Input name="goal" type="number" min={1} defaultValue={goal} required />
          </Field>
          <Button type="submit" size="sm" className="self-end">
            Set goal
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
