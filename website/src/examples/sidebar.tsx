"use client";

import { useState, type MouseEvent } from "react";
import {
  IconArrowsSplit,
  IconBook,
  IconFileText,
  IconInbox,
  IconLayoutDashboard,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconSettings,
} from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSection,
} from "@/components/ui/sidebar";

const titles: Record<string, string> = {
  "#overview": "Overview",
  "#inbox": "Inbox",
  "#documents": "Documents",
  "#contracts": "Contracts",
  "#invoices": "Invoices",
  "#proposals": "Proposals and statements of work",
  "#automations": "Automations",
  "#guides": "Guides",
  "#settings": "Settings",
};

/** One tree for both places, so the sidebar and the phone menu cannot disagree. */
function Navigation({ page }: { page: string }) {
  const at = (href: string) => ({ href, active: page === href });

  return (
    <>
      <SidebarContent>
        <SidebarSection title="Workspace">
          <SidebarItem icon={<IconLayoutDashboard />} {...at("#overview")}>
            Overview
          </SidebarItem>
          <SidebarItem icon={<IconInbox />} badge={3} badgeLabel="3 unread" {...at("#inbox")}>
            Inbox
          </SidebarItem>
          <SidebarGroup label="Documents" icon={<IconFileText />} count={3} {...at("#documents")}>
            <SidebarItem {...at("#contracts")}>Contracts</SidebarItem>
            <SidebarItem {...at("#invoices")}>Invoices</SidebarItem>
            <SidebarItem {...at("#proposals")}>Proposals and statements of work</SidebarItem>
          </SidebarGroup>
          <SidebarItem icon={<IconArrowsSplit />} badge={<Badge variant="brand">Beta</Badge>} {...at("#automations")}>
            Automations
          </SidebarItem>
        </SidebarSection>
        <SidebarSection title="Help">
          <SidebarItem icon={<IconBook />} {...at("#guides")}>
            Guides
          </SidebarItem>
        </SidebarSection>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem icon={<IconSettings />} {...at("#settings")}>
          Settings
        </SidebarItem>
      </SidebarFooter>
    </>
  );
}

export function SidebarExample() {
  const [page, setPage] = useState("#invoices");
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // A real app passes its router's Link as linkComponent; this preview only
  // moves the current page.
  function follow(event: MouseEvent<HTMLElement>) {
    const href = (event.target as Element).closest("a")?.getAttribute("href");
    if (!href) return;
    event.preventDefault();
    setPage(href);
  }

  return (
    <div className="flex h-64 w-full max-w-3xl overflow-hidden border border-border bg-background md:h-[34rem]">
      <Sidebar aria-label="Workspace" collapsed={collapsed} onClick={follow} className="max-md:hidden">
        <SidebarHeader className="justify-between pr-3">
          {collapsed ? null : <span className="text-sm font-semibold">Northwind</span>}
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <IconLayoutSidebarLeftExpand aria-hidden="true" />
            ) : (
              <IconLayoutSidebarLeftCollapse aria-hidden="true" />
            )}
          </Button>
        </SidebarHeader>
        <Navigation page={page} />
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-separator px-4">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open menu" className="md:hidden">
                <IconMenu2 aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" padding="none" className="overflow-hidden">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Pages in this workspace.</SheetDescription>
              <Sidebar
                variant="plain"
                aria-label="Workspace"
                className="w-full"
                onClick={follow}
                onNavigate={() => setMenuOpen(false)}
              >
                <SidebarHeader>
                  <span className="text-sm font-semibold">Northwind</span>
                </SidebarHeader>
                <Navigation page={page} />
              </Sidebar>
            </SheetContent>
          </Sheet>
          <p className="min-w-0 truncate text-sm font-semibold">{titles[page]}</p>
        </div>
        <p className="p-4 text-sm leading-relaxed text-muted-foreground">
          The group that holds the current page opens by itself. On a phone the same navigation opens from the menu button.
        </p>
      </div>
    </div>
  );
}
