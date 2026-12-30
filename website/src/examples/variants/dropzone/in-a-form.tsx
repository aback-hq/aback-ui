"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/ui/dropzone";
import { Field } from "@/components/ui/field";

export function DropzoneFormExample() {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(file ? undefined : "Attach a receipt.");
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <Field label="Receipt" required error={error}>
        <Dropzone
          accept=".pdf"
          inputProps={{ name: "receipt" }}
          label={file ? file.name : "Drop a PDF here"}
          description={file ? "Drop another file to replace it" : "or click to browse"}
          onFilesAccepted={([accepted]) => {
            setFile(accepted);
            setError(undefined);
          }}
          onFilesRejected={() => setError("Only PDF files are accepted.")}
        />
      </Field>
      <Button type="submit" className="self-start">
        Send claim
      </Button>
    </form>
  );
}
