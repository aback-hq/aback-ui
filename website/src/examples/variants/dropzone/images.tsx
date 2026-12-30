"use client";

import { useState } from "react";

import { Dropzone, formatFileSize, type FileRejection } from "@/components/ui/dropzone";

const limit = 2 * 1024 * 1024;

function explain({ file, reason }: FileRejection) {
  if (reason === "type") return `${file.name} is not a PNG, JPG, or WebP image.`;
  if (reason === "size") return `${file.name} is ${formatFileSize(file.size)}. The limit is 2 MB.`;
  return `${file.name} was left out. Add up to four images at a time.`;
}

export function DropzoneImagesExample() {
  const [added, setAdded] = useState<string[]>([]);
  const [problems, setProblems] = useState<string[]>([]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Dropzone
        paste
        multiple
        maxFiles={4}
        maxSize={limit}
        accept="image/png,image/jpeg,image/webp"
        label="Drop or paste images"
        hint="PNG, JPG, or WebP, up to 2 MB each"
        onFilesAccepted={(files) => {
          setAdded(files.map((file) => file.name));
          setProblems([]);
        }}
        onFilesRejected={(rejections) => setProblems(rejections.map(explain))}
      />
      <p role="status" className="text-sm">
        {added.length > 0 ? `Added ${added.join(", ")}` : null}
      </p>
      <div role="alert" className="text-sm text-danger">
        {problems.map((problem) => (
          <p key={problem}>{problem}</p>
        ))}
      </div>
    </div>
  );
}
