"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormDialog } from "@/components/ui/form-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function FormDialogExample() {
  const [projects, setProjects] = useState(["Atlas"]);

  return (
    <div className="flex flex-col items-center gap-4">
      <FormDialog
        trigger={<Button>New project</Button>}
        title="Create a project"
        description="Projects keep their own members, domains, and settings."
        submitLabel="Create project"
        pendingLabel="Creating"
        guardUnsaved
        onSubmit={async (data) => {
          const name = String(data.get("name")).trim();
          await wait(900);
          if (projects.some((project) => project.toLowerCase() === name.toLowerCase())) {
            throw new Error(`There is already a project called ${name}. Choose another name.`);
          }
          setProjects([...projects, name]);
        }}
      >
        <Field label="Name" required>
          <Input name="name" required maxLength={40} autoComplete="off" placeholder="Website redesign" />
        </Field>
        <Field label="Region" description="Where its data is stored. This cannot be changed later.">
          <Select name="region" defaultValue="eu">
            <option value="eu">European Union</option>
            <option value="us">United States</option>
            <option value="ap">Asia Pacific</option>
          </Select>
        </Field>
        <Field label="Notes">
          <Textarea name="notes" rows={3} placeholder="What is it for?" />
        </Field>
      </FormDialog>

      <p role="status" className="text-sm text-muted-foreground">
        Projects: <span className="font-medium text-foreground">{projects.join(", ")}</span>
      </p>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Name it Atlas to see an error stay in the dialog, or type something and press Escape.
      </p>
    </div>
  );
}
