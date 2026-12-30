import * as React from "react";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { FileList, FileListItem, type FileListProps } from "./file-list.js";

const initial = ["a.pdf", "b.pdf", "c.pdf"];

/** The list as a page would hold it: names in state, keyed by name. */
function Files({ names = initial, wait = 0, ...props }: { names?: string[]; wait?: number } & FileListProps) {
  const [files, setFiles] = React.useState(names);
  const later = (update: () => void) => (wait ? void setTimeout(update, wait) : update());
  function move(from: number, to: number) {
    later(() =>
      setFiles((current) => {
        const next = [...current];
        next.splice(to, 0, ...next.splice(from, 1));
        return next;
      }),
    );
  }
  return (
    <FileList label="Files to merge" onClear={() => setFiles([])} {...props}>
      {files.map((name, index) => (
        <FileListItem
          key={name}
          name={name}
          size={2048}
          onRemove={() => later(() => setFiles((current) => current.filter((entry) => entry !== name)))}
          onMoveUp={index > 0 ? () => move(index, index - 1) : undefined}
          onMoveDown={index < files.length - 1 ? () => move(index, index + 1) : undefined}
        />
      ))}
    </FileList>
  );
}

const names = () =>
  screen.getAllByRole("listitem").map((row) => row.querySelector("[title]")!.getAttribute("title"));

describe("FileList", () => {
  it("names the list and writes the count and the total size", () => {
    render(<Files totalSize={6144} />);
    const list = screen.getByRole("list", { name: "Files to merge" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("3 files")).toBeInTheDocument();
    expect(screen.getByText("3 files").parentElement).toHaveTextContent("6.0 KB");
  });

  it("has no header until there is something to put in it", () => {
    const { container, rerender } = render(<FileList>{null}</FileList>);
    expect(container.querySelector("[data-slot=file-list-header]")).toBeNull();
    rerender(<FileList count={1} formatCount={(count) => `${count} fichier`} />);
    expect(screen.getByText("1 fichier")).toBeInTheDocument();
  });

  it("clears every row, then says the list is empty and takes the focus", async () => {
    const user = userEvent.setup();
    render(<Files empty="Nothing here yet." />);
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    const list = screen.getByRole("list", { name: "Files to merge" });
    expect(list).toHaveFocus();
    expect(list).toHaveAccessibleDescription("Nothing here yet.");
    expect(screen.queryByRole("button", { name: "Clear all" })).not.toBeInTheDocument();
  });

  it("moves focus to the next row's Remove, then the previous one, then the list", async () => {
    const user = userEvent.setup();
    render(<Files />);
    await user.click(screen.getByRole("button", { name: "Remove b.pdf" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Remove c.pdf" })).toHaveFocus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Remove a.pdf" })).toHaveFocus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("list")).toHaveFocus());
    expect(screen.getByText("No files yet.")).toBeInTheDocument();
  });

  it("still moves focus when the row goes a moment later", async () => {
    const user = userEvent.setup();
    render(<Files wait={20} />);
    await user.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    expect(screen.getByRole("button", { name: "Remove a.pdf" })).toHaveFocus();
    await waitFor(() => expect(screen.getByRole("button", { name: "Remove b.pdf" })).toHaveFocus());
  });

  it("goes to the row itself when the next one cannot be removed", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <FileList>
        <FileListItem key="a" name="a.pdf" onRemove={() => {}} />
        <FileListItem key="b" name="b.pdf" />
      </FileList>,
    );
    await user.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    rerender(
      <FileList>
        <FileListItem key="b" name="b.pdf" />
      </FileList>,
    );
    await waitFor(() => expect(screen.getByRole("listitem")).toHaveFocus());
  });

  it("does not take focus from elsewhere when a row goes by itself", async () => {
    const tree = (shown: string[]) => (
      <>
        <input aria-label="Name" />
        <FileList>
          {shown.map((name) => (
            <FileListItem key={name} name={name} onRemove={() => {}} />
          ))}
        </FileList>
      </>
    );
    const { rerender } = render(tree(["a.pdf", "b.pdf"]));
    screen.getByRole("textbox").focus();
    rerender(tree(["b.pdf"]));
    await act(async () => {});
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("keeps focus on the row that moved and announces where it is", async () => {
    const user = userEvent.setup();
    render(<Files />);
    await user.click(screen.getByRole("button", { name: "Move c.pdf up" }));
    expect(names()).toEqual(["a.pdf", "c.pdf", "b.pdf"]);
    expect(screen.getByRole("button", { name: "Move c.pdf up" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("c.pdf moved to position 2 of 3");

    // At the top there is no further up, so the other direction takes over.
    await user.keyboard("{Enter}");
    expect(names()).toEqual(["c.pdf", "a.pdf", "b.pdf"]);
    expect(screen.getByRole("button", { name: "Move c.pdf up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move c.pdf down" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("c.pdf moved to position 1 of 3");
  });

  it("says nothing when the page refuses a move", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <FileList>
        <FileListItem name="a.pdf" onMoveDown={() => {}} />
        <FileListItem name="b.pdf" onMoveUp={() => {}} />
      </FileList>,
    );
    await user.click(screen.getByRole("button", { name: "Move b.pdf up" }));
    rerender(
      <FileList>
        <FileListItem name="a.pdf" onMoveDown={() => {}} />
        <FileListItem name="b.pdf" onMoveUp={() => {}} />
      </FileList>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.getByRole("button", { name: "Move b.pdf up" })).toHaveFocus();
  });

  it("disables every control at once", () => {
    render(<Files disabled />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <>
        <Files totalSize={6144} />
        <FileList label="Uploads">
          <FileListItem name="a.mov" size={100} status="uploading" progress={40} />
          <FileListItem name="b.mov" status="error" error="Too large." onRetry={() => {}} onRemove={() => {}} />
          <FileListItem name="c.mov" status="done" media={<img src="data:," alt="" />} />
        </FileList>
        <FileList label="Nothing" />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});

describe("FileListItem", () => {
  it("keeps the extension in view and the full name available", () => {
    const name = "holiday in lisbon with everyone (2).mp4";
    const { container } = render(
      <FileList>
        <FileListItem name={name} />
      </FileList>,
    );
    expect(screen.getByText(name)).toBeInTheDocument();
    expect(screen.getByTitle(name)).toBeInTheDocument();
    const [start, end] = container.querySelectorAll("[data-slot=file-list-item-name] > [aria-hidden]");
    expect(end).toHaveTextContent("ne (2).mp4");
    expect(end).toHaveClass("shrink-0");
    expect(`${start!.textContent}${end!.textContent}`).toBe(name);
  });

  it.each(["README", ".env", "a.b", "notes.this-is-not-an-extension", "🎬🎬🎬🎬🎬🎬🎬🎬🎬🎬🎬🎬.mov", ""])(
    "never loses a letter of %j",
    (name) => {
      const { container } = render(<FileListItem name={name} />);
      const parts = container.querySelectorAll("[data-slot=file-list-item-name] > [aria-hidden]");
      expect(Array.from(parts, (part) => part.textContent).join("")).toBe(name);
    },
  );

  it("says the status in words, with the percentage while uploading", () => {
    const { rerender } = render(<FileListItem name="a.mov" size={1024} />);
    expect(screen.getByRole("listitem")).toHaveTextContent(/^a\.mova\.mov1\.0 KB$/);
    rerender(<FileListItem name="a.mov" status="uploading" progress={42.7} />);
    expect(screen.getByText("Uploading 42%")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "a.mov: Uploading" })).toHaveAttribute("aria-valuenow", "42");
    rerender(<FileListItem name="a.mov" status="uploading" statusLabel="Compressing" />);
    expect(screen.getByRole("progressbar", { name: "a.mov: Compressing" })).not.toHaveAttribute("aria-valuenow");
    rerender(<FileListItem name="a.mov" status="done" />);
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("announces failures together, and only when they happen", () => {
    const tree = (failed: boolean) => (
      <FileList>
        <FileListItem name="a.mov" status={failed ? "error" : "uploading"} error="Too large." />
        <FileListItem name="b.mov" status={failed ? "error" : "uploading"} />
        <FileListItem name="old.mov" status="error" error="Failed before." />
      </FileList>
    );
    const { rerender } = render(tree(false));
    expect(screen.getByRole("status")).toHaveTextContent("");
    rerender(tree(true));
    expect(screen.getByRole("status")).toHaveTextContent("a.mov: Failed. Too large. b.mov: Failed.");
  });

  it("offers Retry only after a failure, and keeps focus on the row when it goes", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    function Example() {
      const [failed, setFailed] = React.useState(true);
      return (
        <FileList>
          <FileListItem
            name="a.mov"
            status={failed ? "error" : "uploading"}
            onRetry={() => {
              onRetry();
              setFailed(false);
            }}
            onRemove={() => {}}
          />
        </FileList>
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Retry a.mov" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Retry a.mov" })).not.toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveFocus();
  });

  it("takes your own controls, words, and media, and works without a FileList", () => {
    const { container } = render(
      <ul>
        <FileListItem
          name="a.pdf"
          meta="12 pages"
          media={null}
          actions={<button type="button">Unlock</button>}
          onRemove={() => {}}
          removeLabel="Supprimer a.pdf"
          className="py-1"
        />
      </ul>,
    );
    expect(screen.getByRole("button", { name: "Unlock" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Supprimer a.pdf" })).toBeInTheDocument();
    expect(screen.getByText("12 pages")).toBeInTheDocument();
    expect(container.querySelector("[data-slot=file-list-item-media]")).toBeNull();
    expect(screen.getByRole("listitem")).toHaveClass("py-1");
    expect(screen.getByRole("listitem")).not.toHaveClass("py-2");
  });
});
