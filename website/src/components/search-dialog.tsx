"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  IconBook,
  IconBox,
  IconHistory,
  IconLayoutGrid,
  IconLoader2,
  IconPencil,
  IconSearch,
  IconTool,
  type Icon,
} from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { pageKind, pageNameFromPath, readRecentPages, rememberPage } from "@/lib/recent-pages";
import { searchEntries, type SearchItem } from "@/lib/search-rank";

const GROUP_ICONS: Record<string, Icon> = {
  Blocks: IconLayoutGrid,
  Docs: IconBook,
  Tools: IconTool,
  Blog: IconPencil,
};

/** Shown before anything is typed. They need no index, so they are there at once. */
const STARTING_POINTS: { heading: string; items: SearchItem[] }[] = [
  {
    heading: "Start here",
    items: [
      { title: "Installation", description: "Set up a project and add your first component.", href: "/docs/installation", group: "Docs" },
      { title: "All components", description: "The full catalogue, with live previews.", href: "/docs/components", group: "Docs" },
      { title: "All blocks", description: "Complete sections built from the components.", href: "/docs/blocks", group: "Blocks" },
      { title: "Theme generator", description: "Build a contrast-checked brand theme from one colour.", href: "/themes", group: "Tools" },
    ],
  },
  {
    heading: "Popular",
    items: [
      { title: "Button", description: "The primary action, with variants and a loading state.", href: "/docs/components/button", group: "Foundation" },
      { title: "Dialog", description: "A modal with focus trapping and Escape to close.", href: "/docs/components/dialog", group: "Overlays" },
      { title: "Combobox", description: "A searchable single-select field.", href: "/docs/components/combobox", group: "Forms" },
      { title: "Users table", description: "Search, filters, sorting, row actions, and pagination.", href: "/docs/blocks/users-table", group: "Blocks" },
    ],
  },
];

// The index is fetched once, the first time someone reaches for the search
// field, and kept for the rest of the visit.
let indexRequest: Promise<SearchItem[]> | undefined;

function loadIndex() {
  indexRequest ??= fetch("/search.json")
    .then((response) => {
      if (!response.ok) throw new Error(`search.json ${response.status}`);
      return response.json() as Promise<SearchItem[]>;
    })
    .catch((error: unknown) => {
      // Lets the next attempt try again after a dropped connection.
      indexRequest = undefined;
      throw error;
    });
  return indexRequest;
}

function warmIndex() {
  loadIndex().catch(() => {});
}

/** Dispatch on window to open the site search from anywhere, such as the home page's search field. */
export const OPEN_SEARCH_EVENT = "aback-ui:open-search";

function ResultRow({ item, icon, onOpen }: { item: SearchItem; icon?: Icon; onOpen: (href: string) => void }) {
  const RowIcon = icon ?? GROUP_ICONS[item.group] ?? IconBox;
  return (
    <CommandItem value={item.href} onSelect={() => onOpen(item.href)} className="gap-3 px-2.5 py-2.5">
      <RowIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{item.title}</span>
        {item.description ? (
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.description}</span>
        ) : null}
      </span>
      <span className="shrink-0 text-xs text-muted-foreground">{item.group}</span>
    </CommandItem>
  );
}

export function SearchDialog() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const modifier = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

  useEffect(() => {
    rememberPage(pathname);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    function onOpenRequest() {
      setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenRequest);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenRequest);
    };
  }, []);

  useEffect(() => {
    if (!open || index) return;
    let current = true;
    loadIndex().then(
      (items) => {
        if (!current) return;
        setFailed(false);
        setIndex(items);
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [open, index, attempt]);

  const typed = query.trim();
  const results = useMemo(() => (index && typed ? searchEntries(typed, index).slice(0, 30) : []), [index, typed]);
  // Titles come from the index once it is here. Until then the address is
  // enough to name a page, so the list does not jump when the index arrives.
  const recent = useMemo(() => {
    if (!open) return [];
    return readRecentPages()
      .filter((href) => href !== pathname)
      .slice(0, 4)
      .map((href) => ({
        title: index?.find((item) => item.href === href)?.title ?? pageNameFromPath(href),
        description: "",
        href,
        group: pageKind(href),
      }));
  }, [open, index, pathname]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  function navigate(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-9 gap-2 bg-muted/40 px-2.5 text-muted-foreground hover:bg-muted sm:w-52 sm:justify-start md:w-9 md:justify-center md:px-0 lg:w-64 lg:justify-start lg:px-2.5 xl:w-72"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => setOpen(true)}
        onPointerEnter={warmIndex}
        onFocus={warmIndex}
      >
        <IconSearch aria-hidden="true" />
        {/* The visible text is the accessible name; at icon-only widths it stays for screen readers. */}
        <span className="sr-only min-w-0 flex-1 text-left font-normal sm:not-sr-only md:sr-only lg:not-sr-only">
          <span className="block truncate">Search documentation</span>
        </span>
        <span aria-hidden="true" className="ml-auto hidden items-center gap-1 sm:flex md:hidden lg:flex">
          <Kbd>{modifier}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search documentation"
        description="Search components, blocks, props, and guides."
        showCloseButton={false}
        // searchEntries has already filtered and ordered the rows.
        commandProps={{ shouldFilter: false, loop: true }}
        className="top-[10%] max-w-[660px] translate-y-0 sm:top-[14%]"
      >
        <CommandInput
          autoFocus
          value={query}
          onValueChange={setQuery}
          placeholder="Search components, blocks, props, and docs"
          wrapperClassName="h-12 px-4"
        />

        <p role="status" className="sr-only">
          {typed && index ? (results.length === 1 ? "1 result" : `${results.length} results`) : ""}
        </p>
        <CommandList className="max-h-[min(420px,60dvh)] scroll-py-2 p-2">
          {!typed ? (
            <>
              {recent.length ? (
                <CommandGroup heading="Recently viewed">
                  {recent.map((item) => (
                    <ResultRow key={item.href} item={item} icon={IconHistory} onOpen={navigate} />
                  ))}
                </CommandGroup>
              ) : null}
              {STARTING_POINTS.map((group) => {
                const items = group.items.filter((item) => !recent.some((seen) => seen.href === item.href));
                return items.length ? (
                  <CommandGroup key={group.heading} heading={group.heading}>
                    {items.map((item) => (
                      <ResultRow key={item.href} item={item} onOpen={navigate} />
                    ))}
                  </CommandGroup>
                ) : null;
              })}
            </>
          ) : results.length ? (
            <CommandGroup heading={results.length === 1 ? "1 result" : `${results.length} results`}>
              {results.map((item) => (
                <ResultRow key={item.href} item={item} onOpen={navigate} />
              ))}
            </CommandGroup>
          ) : (
            <CommandEmpty className="px-6 py-12 text-center">
              {index ? (
                <>
                  <span className="mx-auto mb-3 flex size-12 items-center justify-center bg-muted text-muted-foreground">
                    <IconSearch aria-hidden="true" className="size-6" />
                  </span>
                  <p className="text-sm font-semibold break-words text-foreground">No results for “{typed}”</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try a shorter word, what it is for, or a prop name.
                  </p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate("/docs/components")}>
                    Browse all components
                  </Button>
                </>
              ) : failed ? (
                <>
                  <p className="text-sm font-semibold text-foreground">Search could not load</p>
                  <p className="mt-1 text-xs text-muted-foreground">Check your connection and try again.</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      setFailed(false);
                      setAttempt((count) => count + 1);
                    }}
                  >
                    Try again
                  </Button>
                </>
              ) : (
                <span className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <IconLoader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
                  Loading search
                </span>
              )}
            </CommandEmpty>
          )}
        </CommandList>

        <div className="flex items-center gap-4 border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            Move
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            Open
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Esc</Kbd>
            Close
          </span>
        </div>
      </CommandDialog>
    </>
  );
}
