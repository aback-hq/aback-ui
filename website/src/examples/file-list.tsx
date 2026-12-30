"use client";

import { useEffect, useState } from "react";
import { IconSortAscendingLetters } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { FileList, FileListItem, type FileStatus } from "@/components/ui/file-list";

interface ExampleFile {
  id: string;
  name: string;
  size: number;
  pages: number;
  status: FileStatus;
  progress: number;
  /** The example's one bad file: it fails half way, until you retry it. */
  fails?: boolean;
}

/** Example data. No file is read or sent. */
const initial: ExampleFile[] = [
  { id: "1", name: "contract-northwind-signed-by-both-parties (2).pdf", size: 2_411_724, pages: 14, status: "ready", progress: 0 },
  { id: "2", name: "appendix-a.pdf", size: 734_003, pages: 6, status: "ready", progress: 0 },
  { id: "3", name: "floor-plan.pdf", size: 9_646_899, pages: 2, status: "ready", progress: 0, fails: true },
  { id: "4", name: "invoice.pdf", size: 88_064, pages: 1, status: "ready", progress: 0 },
];

/** One tick of the pretend upload. Smaller files get there first. */
function advance(file: ExampleFile): ExampleFile {
  if (file.status !== "uploading") return file;
  const progress = Math.min(100, file.progress + Math.max(4, 24 - file.size / 500_000));
  if (file.fails && progress >= 50) return { ...file, status: "error", progress: 50 };
  return { ...file, progress, status: progress >= 100 ? "done" : "uploading" };
}

export function FileListExample() {
  const [files, setFiles] = useState(initial);
  const uploading = files.some((file) => file.status === "uploading");

  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => setFiles((current) => current.map(advance)), 300);
    return () => clearInterval(timer);
  }, [uploading]);

  function move(from: number, to: number) {
    setFiles((current) => {
      const next = [...current];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <FileList
        label="Files to merge"
        totalSize={files.reduce((sum, file) => sum + file.size, 0)}
        onClear={() => setFiles([])}
        empty="No files left. Reset the example to bring them back."
        actions={
          files.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setFiles((current) => [...current].sort((a, b) => a.name.localeCompare(b.name, "en")))}
            >
              <IconSortAscendingLetters aria-hidden="true" />
              Sort A to Z
            </Button>
          ) : null
        }
      >
        {files.map((file, index) => (
          <FileListItem
            key={file.id}
            name={file.name}
            size={file.size}
            meta={file.pages === 1 ? "1 page" : `${file.pages} pages`}
            status={file.status}
            progress={file.progress}
            error="The connection dropped half way. Retry to send it again."
            onRemove={() => setFiles((current) => current.filter((entry) => entry.id !== file.id))}
            onRetry={() =>
              setFiles((current) =>
                current.map((entry) =>
                  entry.id === file.id ? { ...entry, status: "uploading", progress: 0, fails: false } : entry,
                ),
              )
            }
            onMoveUp={index > 0 ? () => move(index, index - 1) : undefined}
            onMoveDown={index < files.length - 1 ? () => move(index, index + 1) : undefined}
          />
        ))}
      </FileList>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          disabled={!files.some((file) => file.status === "ready")}
          onClick={() =>
            setFiles((current) =>
              current.map((file) => (file.status === "ready" ? { ...file, status: "uploading" } : file)),
            )
          }
        >
          Upload
        </Button>
        <Button type="button" variant="outline" onClick={() => setFiles(initial)}>
          Reset
        </Button>
        <p className="text-xs text-muted-foreground">Example data. Nothing is uploaded.</p>
      </div>
    </div>
  );
}
