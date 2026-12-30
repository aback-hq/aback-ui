import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Badge } from "./badge.js";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  type SidebarGroupProps,
  SidebarHeader,
  SidebarItem,
  type SidebarProps,
  SidebarSection,
} from "./sidebar.js";

const icon = <svg data-testid="icon" />;

function Example({ page = "/inbox", group, ...props }: SidebarProps & { page?: string; group?: Partial<SidebarGroupProps> }) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>Northwind</SidebarHeader>
      <SidebarContent>
        <SidebarSection title="Workspace" action={<button type="button">Add</button>}>
          <SidebarItem href="/inbox" icon={icon} active={page === "/inbox"} badge={3} badgeLabel="3 unread">
            Inbox
          </SidebarItem>
          <SidebarItem href="/reports" icon={icon} active={page === "/reports"} badge={0}>
            Reports
          </SidebarItem>
        </SidebarSection>
        <SidebarSection title="Tools">
          <SidebarGroup label="PDF" icon={icon} count={2} {...group}>
            <SidebarItem href="/pdf/merge" active={page === "/pdf/merge"}>
              Merge
            </SidebarItem>
            <SidebarItem href="/pdf/split" active={page === "/pdf/split"}>
              Split
            </SidebarItem>
          </SidebarGroup>
        </SidebarSection>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem href="/settings" icon={icon}>
          Settings
        </SidebarItem>
      </SidebarFooter>
    </Sidebar>
  );
}

const pages = () => document.querySelector<HTMLElement>("[data-slot=sidebar-group-content]")!;

describe("Sidebar", () => {
  it("is a named landmark whose lists are named by their titles", () => {
    const { rerender } = render(<Example />);
    expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass("w-64", "bg-sidebar");
    expect(within(screen.getByRole("list", { name: "Workspace" })).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();

    rerender(<Example aria-label="Documentation" variant="plain" className="w-full" />);
    const nav = screen.getByRole("navigation", { name: "Documentation" });
    expect(nav).toHaveClass("w-full");
    expect(nav).not.toHaveClass("bg-sidebar");
  });

  it("marks the current page, and reads counts after the label", () => {
    render(<Example />);
    const inbox = screen.getByRole("link", { name: "Inbox, 3 unread" });
    expect(inbox).toHaveAttribute("aria-current", "page");
    expect(inbox).toHaveAttribute("href", "/inbox");
    // A count of 0 is left out of the row and its name.
    const reports = screen.getByRole("link", { name: "Reports" });
    expect(reports).not.toHaveAttribute("aria-current");
    // Outside a list there is no stray list item.
    expect(screen.getByRole("link", { name: "Settings" }).closest("li")).toBeNull();
  });

  it("keeps a Badge readable when it has no label of its own", () => {
    render(
      <Sidebar>
        <SidebarItem href="/ask" badge={<Badge>Beta</Badge>}>
          Ask
        </SidebarItem>
      </Sidebar>,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName(/^Ask, ?Beta$/);
  });

  it("moves with Tab alone, one stop per link", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("link", { name: /Inbox/ })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("link", { name: /Inbox/ })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Reports" })).toHaveFocus();
  });

  it("uses one link component for every link, and any child with asChild", () => {
    const RouterLink = ({ href, ...props }: React.ComponentProps<"a">) => <a data-router="" href={`/app${href}`} {...props} />;
    render(
      <Sidebar linkComponent={RouterLink}>
        <SidebarItem href="/inbox">Inbox</SidebarItem>
        <SidebarGroup label="PDF" href="/pdf" defaultOpen>
          <SidebarItem href="/merge">Merge</SidebarItem>
        </SidebarGroup>
        <SidebarItem asChild icon={icon} className="mt-2">
          <button type="button">Invite people</button>
        </SidebarItem>
      </Sidebar>,
    );
    for (const name of ["Inbox", "PDF", "Merge"]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("data-router");
    }
    expect(screen.getByRole("link", { name: "Merge" })).toHaveAttribute("href", "/app/merge");
    const invite = screen.getByRole("button", { name: "Invite people" });
    expect(invite).toHaveClass("mt-2");
    expect(within(invite).getByTestId("icon")).toBeInTheDocument();
  });

  it("calls onNavigate for a link followed in this tab only", () => {
    const onNavigate = vi.fn();
    const stay = (event: React.MouseEvent) => event.preventDefault();
    render(
      <Sidebar onNavigate={onNavigate} onClick={stay}>
        <SidebarItem href="/inbox">Inbox</SidebarItem>
        <SidebarItem href="https://example.com" target="_blank">
          Help
        </SidebarItem>
        <SidebarItem asChild>
          <button type="button">Invite</button>
        </SidebarItem>
      </Sidebar>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Inbox" }), { metaKey: true });
    fireEvent.click(screen.getByRole("link", { name: "Help" }));
    fireEvent.click(screen.getByRole("button", { name: "Invite" }));
    expect(onNavigate).not.toHaveBeenCalled();
    // A router link prevents the default and moves on its own, and still counts.
    fireEvent.click(screen.getByRole("link", { name: "Inbox" }));
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("scrolls the current page into view inside the list, now and after a navigation", async () => {
    const tops: Record<string, number> = { "/inbox": 900, "/reports": 60 };
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      if (this.matches("[data-slot=sidebar-content]")) return { top: 0, bottom: 300 } as DOMRect;
      const top = tops[this.getAttribute("href") ?? ""] ?? 0;
      return { top, bottom: top + 36 } as DOMRect;
    });
    const { rerender } = render(<Example page="/inbox" />);
    const list = document.querySelector("[data-slot=sidebar-content]")!;
    await waitFor(() => expect(list.scrollTop).toBe(800));
    // In view already, so the list stays where the person left it.
    list.scrollTop = 10;
    rerender(<Example page="/reports" />);
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(list.scrollTop).toBe(10);
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<Example group={{ href: "/pdf", defaultOpen: true }} />);
    await expectNoA11yViolations(container);
  });
});

describe("SidebarGroup", () => {
  it("opens and closes from a button that controls its list", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example group={{ onOpenChange }} />);
    const toggle = screen.getByRole("button", { name: "PDF, 2" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", pages().id);
    expect(pages()).not.toBeVisible();

    toggle.focus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "PDF" })).toBeVisible();
    await user.keyboard(" ");
    expect(pages()).not.toBeVisible();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("keeps the link and the toggle apart when it has a page of its own", async () => {
    const user = userEvent.setup();
    render(<Example group={{ href: "/pdf" }} />);
    expect(screen.getByRole("link", { name: "PDF, 2" })).toHaveAttribute("href", "/pdf");
    const toggle = screen.getByRole("button", { name: "PDF" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps closed pages in the HTML, where the browser's search can open them", () => {
    render(<Example />);
    expect(within(pages()).getByText("Merge").closest("a")).toHaveAttribute("href", "/pdf/merge");
    expect(pages()).toHaveAttribute("hidden", "until-found");
    fireEvent(pages(), new Event("beforematch", { bubbles: true }));
    expect(pages()).not.toHaveAttribute("hidden");
    expect(screen.getByRole("button", { name: "PDF, 2" })).toHaveAttribute("aria-expanded", "true");
  });

  it("is open in the server's HTML when it holds the current page", () => {
    expect(renderToString(<Example page="/pdf/split" />)).toContain('aria-expanded="true"');
    const closed = renderToString(<Example />);
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).toContain('href="/pdf/split"');
  });

  it("opens when a navigation enters it, and stays closed when closed by hand", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example />);
    const toggle = screen.getByRole("button", { name: "PDF, 2" });
    rerender(<Example page="/pdf/merge" />);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.click(toggle);
    rerender(<Example page="/pdf/merge" title="again" />);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    rerender(<Example page="/pdf/split" title="again" />);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("opens every group around a page that a wrapper component marks", () => {
    const NavLink = ({ href }: { href: string }) => (
      <SidebarItem href={href} active={href === "/deep"}>
        Deep page
      </SidebarItem>
    );
    render(
      <Sidebar>
        <SidebarSection>
          <SidebarGroup label="Outer">
            <SidebarGroup label="Inner">
              <NavLink href="/deep" />
            </SidebarGroup>
          </SidebarGroup>
          <SidebarGroup label="Other">
            <NavLink href="/other" />
          </SidebarGroup>
        </SidebarSection>
      </Sidebar>,
    );
    expect(screen.getByRole("button", { name: "Outer" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Inner" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Other" })).toHaveAttribute("aria-expanded", "false");
  });

  it("leaves a controlled group to its owner, and asks it to open for the current page", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(<Example group={{ open: false, onOpenChange }} />);
    const toggle = screen.getByRole("button", { name: "PDF, 2" });
    await user.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    onOpenChange.mockClear();
    rerender(<Example page="/pdf/merge" group={{ open: false, onOpenChange }} />);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    onOpenChange.mockClear();
    rerender(<Example page="/pdf/merge" group={{ open: true, onOpenChange }} />);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("a collapsed Sidebar", () => {
  it("keeps every name, and shows it in a tooltip", async () => {
    const user = userEvent.setup();
    const { container } = render(<Example collapsed />);
    expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass("w-16");
    expect(screen.getByRole("list", { name: "Workspace" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();

    const inbox = screen.getByRole("link", { name: "Inbox, 3 unread" });
    await user.hover(inbox);
    await waitFor(() => expect(document.querySelector("[data-slot=tooltip-content]")).toHaveTextContent("Inbox3 unread"));
    await expectNoA11yViolations(container);
  });

  it("uses the first letter where an item has no icon", () => {
    render(
      <Sidebar collapsed>
        <SidebarItem href="/billing">Billing</SidebarItem>
      </Sidebar>,
    );
    expect(document.querySelector("[data-slot=sidebar-icon]")).toHaveTextContent("B");
    expect(screen.getByRole("link", { name: "Billing" })).toBeInTheDocument();
  });

  it("opens a group's pages beside its icon, and closes them after a navigation", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <Example
        collapsed
        group={{ href: "/pdf" }}
        onNavigate={onNavigate}
        onClick={(event) => event.preventDefault()}
      />,
    );
    const trigger = screen.getByRole("button", { name: "PDF, 2" });
    await user.click(trigger);
    const flyout = await screen.findByRole("dialog", { name: "PDF" });
    expect(within(flyout).getByRole("link", { name: "PDF" })).toHaveAttribute("href", "/pdf");
    await expectNoA11yViolations(flyout);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    fireEvent.click(within(await screen.findByRole("dialog")).getByRole("link", { name: "Split" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("remembers which groups were open", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example />);
    await user.click(screen.getByRole("button", { name: "PDF, 2" }));
    rerender(<Example collapsed />);
    expect(pages()).not.toBeVisible();
    rerender(<Example />);
    expect(pages()).toBeVisible();
  });
});
