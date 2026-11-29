import type { ReactNode } from "react";
import { IconChevronLeft, IconChevronRight, IconPlus, IconSearch } from "@tabler/icons-react";

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  cn,
} from "@aback-ui/ui";

/*
 * The picture on the right of the home hero, after the Aback Sign hero: an
 * app screen with what happened around it floating over it. Every control is
 * the real Aback UI component, not a drawing of one. The scene is a picture,
 * so it is hidden from assistive technology and inert (nothing in it takes
 * focus or clicks); the hero passes a text description alongside it.
 */

/** A flat plate with a hairline edge and one shadow: how each part sits on the stage. */
function Plate({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden border border-border bg-card text-card-foreground shadow-plate", className)}>
      {children}
    </div>
  );
}

/** Fictional people, on the reserved example.com domain. */
const MEMBERS = [
  { initials: "PR", name: "Priya Raman", email: "priya@example.com", role: "Owner", status: "Active" },
  { initials: "AM", name: "Arjun Mehta", email: "arjun@example.com", role: "Admin", status: "Active" },
  { initials: "LO", name: "Lena Ortiz", email: "lena@example.com", role: "Member", status: "Invited" },
  { initials: "SO", name: "Sam Okafor", email: "sam@example.com", role: "Member", status: "Active" },
] as const;

/** The lines `aback-ui add dialog` prints in a project that has run init. */
const CLI_LINES = [
  { tone: "text-inverse-muted", text: "→ Resolving 1 item(s)" },
  { tone: "text-primary-300", text: "✓ Wrote src/components/ui/dialog.tsx" },
  { tone: "text-primary-300", text: "✓ Installed utils, dialog (1 file written)." },
] as const;

export function HomeHeroScene() {
  return (
    <div aria-hidden="true" inert className="relative w-full select-none">
      <Plate>
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Team members</p>
            <p className="text-xs text-muted-foreground">4 people · 1 invite pending</p>
          </div>
          <Button size="sm" className="ml-auto">
            <IconPlus aria-hidden="true" />
            Invite
          </Button>
        </div>

        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <InputGroup className="h-8 max-w-64">
            <InputGroupAddon>
              <IconSearch aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput readOnly tabIndex={-1} placeholder="Search by name or email" className="text-xs" />
          </InputGroup>
          <Badge variant="outline" className="ml-auto hidden sm:inline-flex">
            All roles
          </Badge>
        </div>

        <Table className="text-xs">
          <TableHeader>
            <TableRow>
              <TableHead className="h-9 pl-4">Name</TableHead>
              <TableHead className="hidden h-9 sm:table-cell">Role</TableHead>
              <TableHead className="h-9 pr-4 text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {MEMBERS.map((member) => (
              <TableRow key={member.email}>
                <TableCell className="py-2.5 pl-4">
                  <span className="flex items-center gap-2.5">
                    <Avatar size="xs">
                      <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{member.name}</span>
                      <span className="block truncate text-muted-foreground">{member.email}</span>
                    </span>
                  </span>
                </TableCell>
                <TableCell className="hidden py-2.5 text-muted-foreground sm:table-cell">{member.role}</TableCell>
                <TableCell className="py-2.5 pr-4 text-right">
                  <Badge dot variant={member.status === "Active" ? "success" : "warning"}>
                    {member.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          <span>Showing 4 of 12</span>
          <span className="flex gap-1">
            <Button variant="outline" size="icon" className="size-7" disabled>
              <IconChevronLeft aria-hidden="true" />
            </Button>
            <Button variant="outline" size="icon" className="size-7">
              <IconChevronRight aria-hidden="true" />
            </Button>
          </span>
        </div>
      </Plate>

      {/* The command that put the dialog in the project. */}
      <div className="absolute -bottom-12 -left-3 hidden w-[330px] border border-inverse-border bg-inverse-card text-inverse-foreground shadow-plate sm:block lg:-left-8">
        <div className="flex items-center gap-1.5 border-b border-inverse-border px-3.5 py-2.5">
          <span className="size-2 bg-inverse-muted/40" />
          <span className="size-2 bg-inverse-muted/40" />
          <span className="size-2 bg-inverse-muted/40" />
          <span className="ml-2 font-mono text-[11px] text-inverse-muted">Terminal</span>
        </div>
        <pre className="overflow-hidden px-3.5 py-3 font-mono text-[11px] leading-[1.7]">
          <span className="block">
            <span className="text-inverse-muted">$ </span>npx aback-ui@latest add dialog
          </span>
          {CLI_LINES.map((line) => (
            <span key={line.text} className={cn("block", line.tone)}>
              {line.text}
            </span>
          ))}
        </pre>
      </div>

      {/* The dialog it added, in use. */}
      <Plate className="absolute -right-6 top-24 hidden w-[280px] xl:block">
        <div className="px-4 pb-4 pt-4">
          <p className="text-sm font-semibold">Remove Arjun Mehta?</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            They lose access to the workspace at once. You can invite them again later.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" size="sm">
              Cancel
            </Button>
            <Button variant="destructive" size="sm">
              Remove
            </Button>
          </div>
        </div>
      </Plate>
    </div>
  );
}
