"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { IconMinus, IconPlus } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

type LinkComponent = React.ElementType<{ href: string }>;

const SidebarContext = React.createContext<{ collapsed: boolean; linkComponent: LinkComponent }>({
  collapsed: false,
  linkComponent: "a",
});

/** Where an item sits: inside a list or loose, at the top level or in a group. */
interface Place {
  list: boolean;
  nested: boolean;
  /** Opens the groups around the item. */
  reveal?: () => void;
}

const loose: Place = { list: false, nested: false };
const topLevel: Place = { list: true, nested: false };
const insideFlyout: Place = { list: true, nested: true };
const PlaceContext = React.createContext(loose);

const rowClass = [
  "group/sidebar-row relative flex w-full min-w-0 items-center text-left outline-none transition-colors duration-150",
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
].join(" ");
const topRowClass = "min-h-9 gap-3 px-2.5 py-1.5 text-sm font-medium";
const nestedRowClass = "min-h-8 gap-2 px-2 py-1 text-[13px]";
const collapsedRowClass = "min-h-9 justify-center px-0";
const idleClass = "text-foreground/80 hover:bg-muted hover:text-foreground";
const nestedIdleClass = "text-muted-foreground hover:bg-muted hover:text-foreground";
// A tint and a bar, so the current page is not shown by colour alone. The bar
// is a border, which Windows contrast themes keep. In a group it lies on the
// group's own line, 9px to the left.
const currentClass = [
  "aria-[current=page]:bg-brand-wash aria-[current=page]:font-medium aria-[current=page]:text-link",
  "aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-0 aria-[current=page]:before:left-0",
  "aria-[current=page]:before:border-l-2 aria-[current=page]:before:border-primary",
].join(" ");
const nestedCurrentClass = "aria-[current=page]:before:-left-[9px]";

// On a group: its heading stands out while the current page is somewhere inside.
const holdsCurrentClass = [
  "[&:has(>[data-slot=sidebar-group-content]_[aria-current=page])>[data-slot=sidebar-group-header]_[data-slot=sidebar-label]]:font-semibold",
  "[&:has(>[data-slot=sidebar-group-content]_[aria-current=page])>[data-slot=sidebar-group-header]_[data-slot=sidebar-label]]:text-foreground",
].join(" ");
// With the page itself out of sight, the group's icon is marked in its place.
const collapsedHoldsCurrentClass = [
  "[&:has(>[data-slot=sidebar-group-content]_[aria-current=page])>[data-slot=sidebar-group-header]]:bg-brand-wash",
  "[&:has(>[data-slot=sidebar-group-content]_[aria-current=page])>[data-slot=sidebar-group-header]]:text-link",
  "[&:has(>[data-slot=sidebar-group-content]_[aria-current=page])>[data-slot=sidebar-group-header]]:shadow-[inset_2px_0_0_var(--primary)]",
].join(" ");

/** The look of one row, at the top level or inside a group. */
function rowClasses(nested: boolean) {
  return cn(
    rowClass,
    nested ? nestedRowClass : topRowClass,
    nested ? nestedIdleClass : idleClass,
    currentClass,
    nested && nestedCurrentClass,
  );
}

export interface SidebarProps extends React.ComponentProps<"nav"> {
  /** `panel` has a surface and a right border. `plain` has neither, for a docs column or inside a Sheet. */
  variant?: "panel" | "plain";
  /** Shows only the icons, 64 pixels wide. Labels become accessible names and tooltips. */
  collapsed?: boolean;
  /**
   * The component for every link, such as your router's `Link`, so moving
   * between pages does not reload the app. It receives `href`. Defaults to `<a>`.
   */
  linkComponent?: LinkComponent;
  /** Runs when a link is followed in this tab, such as to close the phone menu. */
  onNavigate?: () => void;
}

/**
 * The navigation of an app or a docs site: a named landmark that fills the
 * height of its container, with a pinned header and footer around a list that
 * scrolls. Compose it from SidebarHeader, SidebarContent, SidebarSection,
 * SidebarItem, SidebarGroup, and SidebarFooter.
 *
 * It does not position itself. For a phone, put the same tree in a Sheet with
 * `padding="none"`.
 */
function Sidebar({
  variant = "panel",
  collapsed = false,
  linkComponent = "a",
  onNavigate,
  onClick,
  className,
  "aria-labelledby": ariaLabelledBy,
  "aria-label": ariaLabel = ariaLabelledBy ? undefined : "Main",
  ...props
}: SidebarProps) {
  const context = React.useMemo(() => ({ collapsed, linkComponent }), [collapsed, linkComponent]);
  return (
    <SidebarContext.Provider value={context}>
      {/* Moving along a row of icons opens the next tooltip at once. */}
      <TooltipProvider>
        <nav
          data-slot="sidebar"
          data-variant={variant}
          data-collapsed={collapsed ? "" : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          onClick={(event) => {
            onClick?.(event);
            if (followsLink(event)) onNavigate?.();
          }}
          className={cn(
            "group/sidebar flex h-full min-h-0 shrink-0 flex-col text-foreground",
            collapsed ? "w-16" : "w-64",
            variant === "panel" && "border-r border-separator bg-sidebar",
            className,
          )}
          {...props}
        />
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

/** The logo or a workspace switcher. Stays in view while the list scrolls. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex min-h-16 shrink-0 items-center gap-2 border-b border-separator px-5 pt-[env(safe-area-inset-top)]",
        "group-data-[collapsed]/sidebar:justify-center group-data-[collapsed]/sidebar:px-0",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The part that scrolls. When the current page is out of view, it scrolls the
 * list, and only the list, until the page shows.
 */
function SidebarContent({ className, ref, ...props }: React.ComponentProps<"div">) {
  const box = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => box.current!, []);

  React.useEffect(() => {
    const element = box.current;
    if (!element) return;
    // A frame later, once a group that holds the page has opened.
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => showCurrent(element));
    };
    schedule();
    // A client-side navigation moves aria-current without remounting the list.
    const observer = new MutationObserver(schedule);
    observer.observe(element, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={box}
      data-slot="sidebar-content"
      className={cn(
        "relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-3 py-5",
        "group-data-[collapsed]/sidebar:gap-3",
        className,
      )}
      {...props}
    />
  );
}

/** Pinned under the list: settings, an account, a plan. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "mt-auto flex shrink-0 flex-col gap-0.5 border-t border-separator px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarSectionProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Names the list below it. Leave it out for a list that needs no name. */
  title?: React.ReactNode;
  /** Sits at the end of the title row, such as a button that adds to the list. */
  action?: React.ReactNode;
}

/** A titled list of SidebarItem and SidebarGroup. */
function SidebarSection({ title, action, className, children, ...props }: SidebarSectionProps) {
  const { collapsed } = React.useContext(SidebarContext);
  const titleId = React.useId();
  return (
    <div
      data-slot="sidebar-section"
      className={cn(
        "flex flex-col gap-1",
        collapsed && "not-first:border-t not-first:border-separator not-first:pt-3",
        className,
      )}
      {...props}
    >
      {title || action ? (
        <div
          data-slot="sidebar-section-header"
          className={cn("flex min-h-6 items-center justify-between gap-2 px-2.5", collapsed && "sr-only")}
        >
          {title ? (
            <p id={titleId} data-slot="sidebar-section-title" className="min-w-0 text-xs font-medium break-words text-muted-foreground">
              {title}
            </p>
          ) : null}
          {action && !collapsed ? <div className="ml-auto flex shrink-0 items-center">{action}</div> : null}
        </div>
      ) : null}
      <PlaceContext.Provider value={topLevel}>
        <ul aria-labelledby={title ? titleId : undefined} className="flex flex-col gap-0.5">
          {children}
        </ul>
      </PlaceContext.Provider>
    </div>
  );
}

export interface SidebarItemProps extends React.ComponentProps<"a"> {
  /** An 18px icon before the label. Decorative. Give every top-level item one if the sidebar collapses. */
  icon?: React.ReactNode;
  /** Marks the page on screen: `aria-current="page"`, a tint, and a bar. */
  active?: boolean;
  /** A count or a Badge at the end of the row. A count of 0 is not shown. */
  badge?: React.ReactNode;
  /** What a screen reader hears instead of the badge, such as "3 unread". */
  badgeLabel?: string;
  /** Render the child, such as a router `Link` that takes `to`, or a button. Its content is the label. */
  asChild?: boolean;
}

/** One destination. Works in a section, in a group, and on its own in the footer. */
function SidebarItem({
  icon,
  active = false,
  badge,
  badgeLabel,
  asChild = false,
  className,
  children,
  "aria-current": ariaCurrent,
  ...props
}: SidebarItemProps) {
  const { collapsed, linkComponent } = React.useContext(SidebarContext);
  const { list, nested, reveal } = React.useContext(PlaceContext);

  // Opens the groups around the current page, now and after a navigation.
  React.useEffect(() => {
    if (active) reveal?.();
  }, [active, reveal]);

  const child =
    asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children : null;
  // A link component takes what an anchor takes.
  const Comp = (child ? Slot.Root : linkComponent) as React.ComponentType<React.ComponentProps<"a">>;
  const label = child ? child.props.children : children;
  const content = (
    <RowContent
      icon={icon}
      label={label}
      collapsed={collapsed}
      trailing={badge ? <SidebarBadge label={badgeLabel} collapsed={collapsed}>{badge}</SidebarBadge> : null}
    />
  );

  const link = (
    <Comp
      data-slot="sidebar-item"
      aria-current={active ? "page" : ariaCurrent}
      className={cn(
        rowClasses(nested),
        collapsed && collapsedRowClass,
        className,
      )}
      {...props}
    >
      {child ? React.cloneElement(child, undefined, content) : content}
    </Comp>
  );

  const row = collapsed ? (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {badge ? <span className="ml-1.5 text-muted-foreground">{badgeLabel ?? badge}</span> : null}
      </TooltipContent>
    </Tooltip>
  ) : (
    link
  );

  return list ? <li data-slot="sidebar-list-item">{row}</li> : row;
}

export interface SidebarGroupProps extends Omit<React.ComponentProps<"li">, "ref"> {
  label: React.ReactNode;
  /** The group's own page. The label becomes a link, and a separate button opens the group. */
  href?: string;
  /** Marks the group's own page as the page on screen. Needs `href`. */
  active?: boolean;
  /** An 18px icon before the label. Decorative. */
  icon?: React.ReactNode;
  /** How many pages the group holds, shown after the label. */
  count?: number | string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Pages under one heading that opens and closes. It opens by itself when the
 * page on screen is inside it. While it is closed its links stay in the HTML,
 * so crawlers follow them, and a browser that can search hidden text opens the
 * group on a match.
 */
function SidebarGroup({
  label,
  href,
  active = false,
  icon,
  count,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const { collapsed, linkComponent: Link } = React.useContext(SidebarContext);
  const { list, nested, reveal: revealParent } = React.useContext(PlaceContext);
  const labelId = React.useId();
  const contentId = React.useId();
  const content = React.useRef<HTMLDivElement>(null);
  // Read from the children for the first render, so the server's HTML already
  // has the right group open. Items report themselves after that.
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(
    () => defaultOpen || active || holdsActive(children),
  );
  const open = openProp ?? uncontrolledOpen;

  function setOpen(next: boolean) {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  // `reveal` stays the same function while the group opens and closes, so a
  // person can close the group they are in without it opening again.
  const revealRef = React.useRef(() => {});
  React.useLayoutEffect(() => {
    revealRef.current = () => {
      if (!open) setOpen(true);
      revealParent?.();
    };
  });
  const reveal = React.useCallback(() => revealRef.current(), []);
  const place = React.useMemo<Place>(() => ({ list: true, nested: true, reveal }), [reveal]);
  const expanded = React.useMemo(() => ({ collapsed: false, linkComponent: Link }), [Link]);

  React.useEffect(() => {
    if (active) reveal();
  }, [active, reveal]);

  // React writes `hidden` as a plain attribute. "until-found" also lets the
  // browser's own search look inside, and says so with an event.
  React.useLayoutEffect(() => {
    const element = content.current;
    if (!element || open || collapsed) return;
    element.setAttribute("hidden", "until-found");
    element.addEventListener("beforematch", reveal);
    return () => {
      element.removeEventListener("beforematch", reveal);
      if (element.hidden) element.setAttribute("hidden", "");
    };
  }, [open, collapsed, reveal]);

  const rowClassName = rowClasses(nested);
  const sign = (
    <span aria-hidden="true" data-slot="sidebar-group-sign" className="flex size-4 shrink-0 items-center justify-center">
      {open ? <IconMinus className="size-3.5" /> : <IconPlus className="size-3.5" />}
    </span>
  );
  const row = (trailing?: React.ReactNode) => (
    <RowContent
      icon={icon}
      label={label}
      labelId={labelId}
      collapsed={collapsed}
      trailing={
        <>
          {count !== undefined ? <Count collapsed={collapsed}>{count}</Count> : null}
          {trailing}
        </>
      }
    />
  );
  const toggle = {
    type: "button",
    "aria-expanded": open,
    "aria-controls": contentId,
    onClick: () => setOpen(!open),
  } as const;
  const Root = list ? "li" : "div";

  return (
    <Root
      data-slot="sidebar-group"
      data-state={open ? "open" : "closed"}
      className={cn("min-w-0", collapsed ? collapsedHoldsCurrentClass : holdsCurrentClass, className)}
      {...(props as React.HTMLAttributes<HTMLElement>)}
    >
      {collapsed ? (
        <GroupFlyout
          label={label}
          href={href}
          active={active}
          className={cn(rowClassName, collapsedRowClass)}
          row={row()}
        >
          {children}
        </GroupFlyout>
      ) : href ? (
        <div
          data-slot="sidebar-group-header"
          className={cn("flex items-stretch transition-colors duration-150", nested ? nestedIdleClass : idleClass)}
        >
          <Link
            href={href}
            data-slot="sidebar-group-link"
            aria-current={active ? "page" : undefined}
            className={cn(rowClassName, "flex-1 hover:bg-transparent")}
          >
            {row()}
          </Link>
          <button
            {...toggle}
            data-slot="sidebar-group-toggle"
            aria-labelledby={labelId}
            className={cn(
              "flex shrink-0 items-center justify-center text-muted-foreground outline-none transition-colors duration-150 hover:bg-foreground/5 hover:text-foreground",
              "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
              nested ? "w-7" : "w-8",
            )}
          >
            {sign}
          </button>
        </div>
      ) : (
        <button {...toggle} data-slot="sidebar-group-header" className={rowClassName}>
          {row(sign)}
        </button>
      )}
      <div ref={content} id={contentId} data-slot="sidebar-group-content" hidden={collapsed || !open}>
        <SidebarContext.Provider value={expanded}>
          <PlaceContext.Provider value={place}>
            <ul
              aria-labelledby={labelId}
              className={cn("flex flex-col gap-0.5 border-l border-border py-0.5 pl-2", nested ? "ml-4" : "ml-[1.1rem]")}
            >
              {children}
            </ul>
          </PlaceContext.Provider>
        </SidebarContext.Provider>
      </div>
    </Root>
  );
}

interface GroupFlyoutProps {
  label: React.ReactNode;
  href?: string;
  active: boolean;
  className: string;
  row: React.ReactNode;
  children?: React.ReactNode;
}

/** A group in the icon-only sidebar: its icon opens the pages beside it. */
function GroupFlyout({ label, href, active, className, row, children }: GroupFlyoutProps) {
  const { linkComponent } = React.useContext(SidebarContext);
  const [open, setOpen] = React.useState(false);
  const [hinting, setHinting] = React.useState(false);
  const titleId = React.useId();
  const expanded = React.useMemo(() => ({ collapsed: false, linkComponent }), [linkComponent]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip open={hinting && !open} onOpenChange={setHinting}>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button
              type="button"
              data-slot="sidebar-group-header"
              aria-current={active ? "page" : undefined}
              className={className}
            >
              {row}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
      <PopoverContent
        side="right"
        align="start"
        aria-labelledby={titleId}
        data-slot="sidebar-group-flyout"
        className="w-60 p-2"
        onClick={(event) => {
          if (followsLink(event)) setOpen(false);
        }}
      >
        <SidebarContext.Provider value={expanded}>
          {href ? (
            <PlaceContext.Provider value={loose}>
              <SidebarItem id={titleId} href={href} active={active} className="px-2 font-semibold">
                {label}
              </SidebarItem>
            </PlaceContext.Provider>
          ) : (
            <p id={titleId} className="flex min-h-9 items-center px-2 text-sm font-semibold break-words">
              {label}
            </p>
          )}
          <PlaceContext.Provider value={insideFlyout}>
            <ul aria-labelledby={titleId} className="ml-2 flex flex-col gap-0.5 border-l border-border py-0.5 pl-2">
              {children}
            </ul>
          </PlaceContext.Provider>
        </SidebarContext.Provider>
      </PopoverContent>
    </Popover>
  );
}

interface RowContentProps {
  icon?: React.ReactNode;
  label: React.ReactNode;
  labelId?: string;
  trailing?: React.ReactNode;
  collapsed: boolean;
}

function RowContent({ icon, label, labelId, trailing, collapsed }: RowContentProps) {
  // The first letter stands in for a missing icon, so no row is empty.
  const mark = icon ?? (collapsed && typeof label === "string" ? label.trim().charAt(0) : null);
  return (
    <>
      {mark ? (
        <span
          aria-hidden="true"
          data-slot="sidebar-icon"
          className={cn(
            "flex min-w-4.5 shrink-0 justify-center [&_svg:not([class*='size-'])]:size-4.5",
            !collapsed &&
              "opacity-70 group-hover/sidebar-row:opacity-100 group-aria-[current=page]/sidebar-row:opacity-100",
          )}
        >
          {mark}
        </span>
      ) : null}
      {/* Long names wrap instead of being cut, so the end is never lost. */}
      <span
        id={labelId}
        data-slot="sidebar-label"
        className={collapsed ? "sr-only" : "min-w-0 flex-1 leading-snug break-words"}
      >
        {label}
      </span>
      {trailing}
    </>
  );
}

function Count({ collapsed, children }: { collapsed: boolean; children: React.ReactNode }) {
  return (
    <>
      <span className="sr-only">, {children}</span>
      {collapsed ? null : (
        <span
          aria-hidden="true"
          data-slot="sidebar-group-count"
          className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
        >
          {children}
        </span>
      )}
    </>
  );
}

function SidebarBadge({ label, collapsed, children }: { label?: string; collapsed: boolean; children: React.ReactNode }) {
  const plain = typeof children === "number" || typeof children === "string";
  if (collapsed) {
    return (
      <>
        <span className="sr-only">, {label ?? children}</span>
        {/* A dot for a count that wants attention. A word such as Beta does not. */}
        {plain ? (
          <span aria-hidden="true" data-slot="sidebar-badge" className="absolute top-1.5 right-1.5 size-1.5 bg-primary" />
        ) : null}
      </>
    );
  }
  const spoken = label ?? (plain ? children : null);
  return (
    <>
      <span className="sr-only">, {spoken}</span>
      <span
        aria-hidden={spoken !== null ? true : undefined}
        data-slot="sidebar-badge"
        className={cn(
          "flex shrink-0 items-center",
          plain && "h-5 min-w-5 justify-center bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums",
        )}
      >
        {children}
      </span>
    </>
  );
}

/** A plain press on a link. One that opens a new tab leaves this page where it is. */
function followsLink(event: React.MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!link || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  return link.getAttribute("target") !== "_blank";
}

function holdsActive(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ active?: boolean; children?: React.ReactNode }>(child) &&
      (child.props.active === true || holdsActive(child.props.children)),
  );
}

function showCurrent(box: HTMLElement) {
  const current = box.querySelector<HTMLElement>('[aria-current="page"]');
  if (!current?.getClientRects().length) return;
  const view = box.getBoundingClientRect();
  const row = current.getBoundingClientRect();
  if (row.top >= view.top && row.bottom <= view.bottom) return;
  box.scrollTop += row.top - view.top - box.clientHeight / 3;
}

export { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarSection, SidebarItem, SidebarGroup };
