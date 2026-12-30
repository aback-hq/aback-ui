"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarSection } from "@aback-ui/ui";

import { blockNav, componentNav, type RegistryNavItem } from "@/data/registry-nav.generated";
import { guideNav, type NavSection } from "@/data/site";

/** Items under their category, with the categories in the order the catalogue shows them. */
function byCategory(items: RegistryNavItem[], order: string[]) {
  return order
    .map((category) => ({ category, items: items.filter((item) => item.category === category) }))
    .filter((group) => group.items.length > 0);
}

const componentGroups = byCategory(componentNav, [
  "Foundation",
  "Layout",
  "Forms",
  "Feedback",
  "Overlays",
  "Navigation",
  "Data Display",
  "Application",
]);
const blockGroups = byCategory(blockNav, ["Application", "Marketing", "Site"]);

function Guides({ section, pathname }: { section: NavSection; pathname: string }) {
  return (
    <SidebarSection title={section.title}>
      {section.items.map((item) => (
        <SidebarItem key={item.href} href={item.href} active={pathname === item.href}>
          {item.title}
        </SidebarItem>
      ))}
    </SidebarSection>
  );
}

function Catalogue({
  title,
  all,
  base,
  groups,
  pathname,
}: {
  title: string;
  all: string;
  base: string;
  groups: ReturnType<typeof byCategory>;
  pathname: string;
}) {
  return (
    <SidebarSection title={title}>
      <SidebarItem href={base} active={pathname === base}>
        {all}
      </SidebarItem>
      {groups.map((group) => (
        <SidebarGroup key={group.category} label={group.category} count={group.items.length}>
          {group.items.map((item) => {
            const href = `${base}/${item.name}`;
            return (
              <SidebarItem key={item.name} href={href} active={pathname === href}>
                {item.title}
              </SidebarItem>
            );
          })}
        </SidebarGroup>
      ))}
    </SidebarSection>
  );
}

/**
 * Every documentation destination, in the library's own Sidebar. The desktop
 * column and the phone drawer render this one tree, so they never disagree.
 */
export function DocsNav({
  label,
  onNavigate,
  children,
}: {
  label: string;
  onNavigate?: () => void;
  /** Shown above the tree, and scrolls with it. */
  children?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <Sidebar variant="plain" aria-label={label} linkComponent={Link} onNavigate={onNavigate} className="w-full">
      <SidebarContent className="px-0 [scrollbar-width:thin]">
        {children}
        {guideNav.slice(0, 2).map((section) => (
          <Guides key={section.title} section={section} pathname={pathname} />
        ))}
        <Catalogue
          title="Components"
          all="All components"
          base="/docs/components"
          groups={componentGroups}
          pathname={pathname}
        />
        <Catalogue title="Blocks" all="All blocks" base="/docs/blocks" groups={blockGroups} pathname={pathname} />
        {guideNav.slice(2).map((section) => (
          <Guides key={section.title} section={section} pathname={pathname} />
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
