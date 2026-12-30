// The pictures in the component catalogue. Each one is the real component,
// rendered to static HTML at build time by scripts/build-thumbnails.tsx, so
// the catalogue shows what ships without loading any of it. Overlays render
// through portals, which have no static HTML, so those draw their open panel
// from the same tokens and parts.
import type { ReactNode } from "react";
import {
  IconArrowUpRight,
  IconBell,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconDownload,
  IconFile,
  IconFolder,
  IconLayoutGrid,
  IconList,
  IconMail,
  IconPhoto,
  IconSearch,
  IconSettings,
  IconUser,
  IconX,
} from "@tabler/icons-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Badge,
  BarList,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CodeBlock,
  CopyButton,
  DescriptionList,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
  EmptyState,
  Field,
  FileList,
  FileListItem,
  FilterChip,
  FilterChips,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Kbd,
  Label,
  Meter,
  PageHeader,
  Pagination,
  Panel,
  PasswordInput,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Rating,
  SearchTrigger,
  SectionHeading,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarItem,
  SidebarSection,
  Skeleton,
  Spinner,
  Stat,
  StatusIndicator,
  Step,
  Steps,
  Switch,
  TabNav,
  TabNavLink,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
  TaskProgress,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
} from "@aback-ui/ui";

/** The panel an overlay opens, drawn in place. */
function Floating({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`border border-border bg-popover text-popover-foreground shadow-lg ${className}`}>{children}</div>
  );
}

/** Radix places a slider's thumbs once it can measure them, so they are drawn here. */
function SliderPicture({ from = 0, to }: { from?: number; to: number }) {
  return (
    <div className="relative h-2 w-full bg-secondary">
      <div className="absolute inset-y-0 bg-primary" style={{ left: `${from}%`, right: `${100 - to}%` }} />
      {(from ? [from, to] : [to]).map((at) => (
        <div
          key={at}
          className="absolute -top-1 size-4 -translate-x-1/2 border-2 border-background bg-primary"
          style={{ left: `${at}%` }}
        />
      ))}
    </div>
  );
}

function MenuRow({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 text-sm [&_svg]:size-4 ${active ? "bg-accent text-accent-foreground" : ""}`}>
      {children}
    </div>
  );
}

const wide = "w-64";

export const thumbnails: Record<string, ReactNode> = {
  sidebar: (
    <Sidebar aria-label="Example" className="h-40 w-48 border border-border">
      <SidebarContent className="gap-0 px-2 py-2">
        <SidebarSection>
          <SidebarItem icon={<IconLayoutGrid />} active>
            Overview
          </SidebarItem>
          <SidebarItem icon={<IconMail />} badge={3}>
            Inbox
          </SidebarItem>
          <SidebarItem icon={<IconSettings />}>Settings</SidebarItem>
        </SidebarSection>
      </SidebarContent>
    </Sidebar>
  ),
  "filter-chips": (
    <FilterChips type="multiple" label="Type" defaultValue={["guide"]} className="w-64 justify-center">
      <FilterChip value="guide" count={18}>
        Guides
      </FilterChip>
      <FilterChip value="tool" count={6}>
        Tools
      </FilterChip>
      <FilterChip value="news" count={11}>
        News
      </FilterChip>
      <FilterChip value="event">Events</FilterChip>
    </FilterChips>
  ),
  "form-dialog": (
    <Floating className="w-64">
      <p className="border-b border-border px-4 py-2.5 text-sm font-semibold">Invite a member</p>
      <div className="px-4 py-3">
        <div className="flex h-7 items-center border border-input px-2 text-xs">bao@example.com</div>
      </div>
      <div className="flex justify-end gap-2 border-t border-border px-4 py-2">
        <Button size="xs" variant="outline">
          Cancel
        </Button>
        <Button size="xs">Send invite</Button>
      </div>
    </Floating>
  ),
  "password-input": <PasswordInput aria-label="Password" defaultValue="example-only" className="w-52" />,
  "file-list": (
    <FileList label="Files" className="w-64">
      <FileListItem name="invoice-october.pdf" size={184_000} status="done" onRemove={() => {}} />
      <FileListItem name="team-photo.png" size={2_400_000} status="uploading" progress={62} onRemove={() => {}} />
    </FileList>
  ),
  "task-progress": (
    <TaskProgress title="Compressing report.pdf" stage="Page 14 of 22" value={64} onCancel={() => {}} className="w-64" />
  ),
  "line-chart": (
    <div className="flex w-56 flex-col gap-2">
      <svg viewBox="0 0 224 80" className="w-full border-b border-border" fill="none" strokeWidth="2">
        <path d="M0 62 32 54 64 58 96 36 128 42 160 24 192 28 224 8V80H0Z" className="fill-chart-1/10" />
        <path d="M0 62 32 54 64 58 96 36 128 42 160 24 192 28 224 8" className="stroke-chart-1" />
        <path d="M0 70 32 66 64 60 96 62 128 52 160 50 192 44 224 40" className="stroke-chart-2" strokeDasharray="5 4" />
      </svg>
      <div className="flex justify-between text-[11px] text-muted-foreground">
        <span>Jul</span>
        <span>Dec</span>
      </div>
    </div>
  ),
  "nav-progress": (
    <div className="h-24 w-56 border border-border bg-card">
      <div className="h-0.5 w-2/3 bg-primary" />
      <div className="flex h-7 items-center gap-1.5 border-b border-border px-2.5">
        <span className="size-1.5 bg-muted-foreground/40" />
        <span className="size-1.5 bg-muted-foreground/40" />
        <span className="ml-1 text-[11px] text-muted-foreground">example.com/reports</span>
      </div>
    </div>
  ),
  badge: (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge variant="success" dot>
        Active
      </Badge>
      <Badge variant="warning" dot>
        Pending
      </Badge>
      <Badge variant="outline">Draft</Badge>
      <Badge variant="brand">New</Badge>
    </div>
  ),
  button: (
    <div className="flex items-center gap-2">
      <Button>Save</Button>
      <Button variant="outline">
        <IconDownload /> Export
      </Button>
    </div>
  ),
  card: (
    <Card className="w-56 gap-3 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-sm">Workspace</CardTitle>
        <CardDescription className="text-xs">Shown to everyone you invite.</CardDescription>
      </CardHeader>
      <CardContent className="px-4">
        <Button size="sm">Open</Button>
      </CardContent>
    </Card>
  ),
  "copy-button": (
    <div className="flex items-center gap-2 border border-border bg-card py-1 pr-1 pl-3 font-mono text-xs">
      npx aback-ui add
      <CopyButton value="x" />
    </div>
  ),
  kbd: (
    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
      <span className="px-1">to search</span>
      <Kbd>Esc</Kbd>
    </div>
  ),
  prose: (
    <div className={wide}>
      <p className="text-sm font-semibold text-foreground">Start with the element</p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        A button already has a <span className="font-medium text-link underline underline-offset-2">role</span>, a focus
        behavior, and keyboard activation.
      </p>
    </div>
  ),
  separator: (
    <div className={`${wide} text-xs text-muted-foreground`}>
      <p className="text-sm font-medium text-foreground">Release notes</p>
      <Separator className="my-3" />
      <div className="flex h-4 items-center gap-3">
        Docs <Separator orientation="vertical" /> Blog <Separator orientation="vertical" /> Source
      </div>
    </div>
  ),
  layout: (
    <div className={`grid ${wide} grid-cols-3 gap-2`}>
      {[0, 1, 2, 3, 4].map((cell) => (
        <div key={cell} className={`h-9 border border-primary-300 bg-brand-wash dark:border-primary-800 ${cell === 3 ? "col-span-2" : ""}`} />
      ))}
    </div>
  ),
  panel: (
    <Panel title="Options" icon={<IconSettings />} size="sm" className={wide}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        Quality <span className="font-medium text-foreground">80%</span>
      </div>
      <SliderPicture to={80} />
    </Panel>
  ),
  "scroll-area": (
    <div className="flex h-24 w-48 border border-border bg-card">
      <div className="flex-1 overflow-hidden p-2 text-xs leading-6 text-muted-foreground">
        v0.8.0
        <br />
        v0.7.0
        <br />
        v0.6.0
        <br />
        v0.5.0
      </div>
      <div className="w-2 bg-muted">
        <div className="h-9 bg-scrollbar-thumb-hover" />
      </div>
    </div>
  ),
  checkbox: (
    <div className="flex flex-col gap-2.5 text-sm">
      {[true, "indeterminate" as const, false].map((checked, index) => (
        <span key={index} className="flex items-center gap-2">
          <Checkbox aria-label="Option" checked={checked} /> {["Weekly digest", "Some projects", "Product news"][index]}
        </span>
      ))}
    </div>
  ),
  combobox: (
    <div className="w-52">
      <div className="flex h-9 items-center justify-between border border-ring bg-background px-3 text-sm">
        Berlin <IconChevronDown className="size-4 text-muted-foreground" />
      </div>
      <Floating className="mt-1">
        <div className="flex h-8 items-center gap-2 border-b border-border px-3 text-xs text-muted-foreground">
          <IconSearch className="size-3.5" /> Ber
        </div>
        <div className="flex items-center justify-between bg-accent px-3 py-1.5 text-sm font-medium text-link">
          Berlin <IconCheck className="size-4" />
        </div>
      </Floating>
    </div>
  ),
  "date-picker": (
    <div className="flex h-9 w-52 items-center gap-2 border border-input bg-background px-3 text-sm shadow-xs">
      <IconCalendar className="size-4 text-muted-foreground" /> Nov 12, 2026
    </div>
  ),
  dropzone: (
    <div className="flex w-56 flex-col items-center gap-1.5 border-2 border-dashed border-primary-300 bg-brand-wash p-4 text-center dark:border-primary-700">
      <IconPhoto className="size-5 text-brand-icon" />
      <span className="text-xs font-medium">Drop images here</span>
      <span className="text-[11px] text-muted-foreground">PNG or JPG, up to 5 MB</span>
    </div>
  ),
  field: (
    <Field label="Email" error="Enter an address like you@example.com." className={wide}>
      <Input defaultValue="you@example" />
    </Field>
  ),
  input: <Input aria-label="Name" defaultValue="Northwind Studio" className="w-52" />,
  "input-group": (
    <InputGroup className="w-52">
      <InputGroupAddon>$</InputGroupAddon>
      <InputGroupInput aria-label="Amount" defaultValue="1,250.00" />
      <InputGroupAddon align="end">USD</InputGroupAddon>
    </InputGroup>
  ),
  label: (
    <div className="flex w-52 flex-col gap-1.5">
      <Label>Project name</Label>
      <div className="h-9 border border-dashed border-input" />
    </div>
  ),
  listbox: (
    <Floating className="w-48 p-1">
      <div className="px-3 py-1 text-xs font-medium text-muted-foreground">Plan</div>
      <MenuRow>Starter</MenuRow>
      <MenuRow active>
        Growth <IconCheck className="ml-auto" />
      </MenuRow>
      <MenuRow>Scale</MenuRow>
    </Floating>
  ),
  "radio-group": (
    <RadioGroup defaultValue="b" aria-label="Plan" className="gap-2.5 text-sm">
      {["Everyone", "Only my team", "Only me"].map((text, index) => (
        <span key={text} className="flex items-center gap-2">
          <RadioGroupItem value={"abc"[index]!} aria-label={text} /> {text}
        </span>
      ))}
    </RadioGroup>
  ),
  rating: <Rating aria-label="Rating" readOnly value={3.5} size="lg" />,
  "save-bar": (
    <div className="flex w-72 items-center justify-between gap-3 border border-border bg-card px-3 py-2 text-xs font-medium shadow-lg">
      Unsaved changes
      <span className="flex gap-1.5">
        <Button size="xs" variant="ghost">
          Discard
        </Button>
        <Button size="xs">Save</Button>
      </span>
    </div>
  ),
  "segmented-control": (
    <SegmentedControl defaultValue="month" aria-label="Period">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  ),
  select: (
    <Select aria-label="Country" containerClassName="w-52">
      <option>India</option>
    </Select>
  ),
  slider: (
    <div className="flex w-52 flex-col gap-6">
      <SliderPicture to={60} />
      <SliderPicture from={25} to={70} />
    </div>
  ),
  switch: (
    <div className="flex flex-col gap-3 text-sm">
      <span className="flex items-center gap-2.5">
        <Switch aria-label="Email" defaultChecked /> Email alerts
      </span>
      <span className="flex items-center gap-2.5 text-muted-foreground">
        <Switch aria-label="Marketing" /> Marketing
      </span>
    </div>
  ),
  textarea: <Textarea aria-label="Notes" className="w-56 resize-none" defaultValue="Ship the settings page, then write the release notes." />,
  "toggle-group": (
    <ToggleGroup type="single" defaultValue="grid" aria-label="View">
      <ToggleGroupItem value="grid" aria-label="Grid">
        <IconLayoutGrid />
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="List">
        <IconList />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  alert: (
    <Alert variant="success" icon className={wide}>
      <AlertTitle>Deployed</AlertTitle>
      <AlertDescription className="text-xs">Build 1.4.2 is live.</AlertDescription>
    </Alert>
  ),
  progress: (
    <div className={wide}>
      <Progress label="Uploading" value={64} showValue />
    </div>
  ),
  "reading-progress": (
    <div className="h-24 w-56 border border-border bg-card">
      <div className="h-1 w-3/5 bg-primary-500" />
      <div className="flex flex-col gap-2 p-3">
        {["w-3/4", "w-full", "w-full", "w-1/2"].map((width, index) => (
          <div key={index} className={`h-1.5 bg-muted ${width}`} />
        ))}
      </div>
    </div>
  ),
  skeleton: (
    <div className="flex w-56 items-center gap-3">
      <Skeleton className="size-10" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  ),
  spinner: <Spinner size="lg" decorative />,
  toast: (
    <Floating className="flex w-64 items-start gap-2.5 p-3 text-sm">
      <IconCheck className="mt-0.5 size-4 text-success" />
      <span>
        <span className="block font-medium">Invite sent</span>
        <span className="text-xs text-muted-foreground">It expires in 7 days.</span>
      </span>
    </Floating>
  ),
  "alert-dialog": (
    <Floating className="w-64 p-4">
      <p className="text-sm font-semibold">Remove this member?</p>
      <p className="mt-1 text-xs text-muted-foreground">They lose access at once.</p>
      <div className="mt-3 flex justify-end gap-2">
        <Button size="xs" variant="outline">
          Cancel
        </Button>
        <Button size="xs" variant="destructive">
          Remove
        </Button>
      </div>
    </Floating>
  ),
  command: (
    <Floating className="w-64">
      <div className="flex h-9 items-center gap-2 border-b border-border px-3 text-xs text-muted-foreground">
        <IconSearch className="size-4" /> Type a command
      </div>
      <div className="p-1">
        <MenuRow active>
          <IconUser /> Invite a member
        </MenuRow>
        <MenuRow>
          <IconSettings /> Open settings
        </MenuRow>
      </div>
    </Floating>
  ),
  "confirm-dialog": (
    <Floating className="w-64 p-4">
      <p className="text-sm font-semibold">Delete northwind?</p>
      <p className="mt-1.5 text-xs">
        Type <span className="font-mono font-semibold">northwind</span> to confirm
      </p>
      <div className="mt-2 flex gap-2">
        <div className="flex h-7 flex-1 items-center border border-input px-2 text-xs">northw</div>
        <Button size="xs" variant="destructive" disabled className="h-7">
          Delete
        </Button>
      </div>
    </Floating>
  ),
  dialog: (
    <Floating className="relative w-64 p-4">
      <IconX className="absolute top-3 right-3 size-4 text-muted-foreground" />
      <p className="text-sm font-semibold">Edit profile</p>
      <div className="mt-3 h-7 border border-input" />
      <div className="mt-3 flex justify-end">
        <Button size="xs">Save changes</Button>
      </div>
    </Floating>
  ),
  "dropdown-menu": (
    <Floating className="w-48 p-1">
      <MenuRow active>
        <IconUser /> Profile <span className="ml-auto text-xs text-muted-foreground">⌘P</span>
      </MenuRow>
      <MenuRow>
        <IconSettings /> Settings
      </MenuRow>
      <div className="-mx-1 my-1 h-px bg-separator" />
      <div className="px-3 py-1.5 text-sm text-destructive">Sign out</div>
    </Floating>
  ),
  "hover-card": (
    <Floating className="flex w-60 items-start gap-3 p-3">
      <Avatar>
        <AvatarFallback>AR</AvatarFallback>
      </Avatar>
      <span className="text-xs text-muted-foreground">
        <span className="block text-sm font-medium text-foreground">Amara Reyes</span>
        Design systems, joined 2024
      </span>
    </Floating>
  ),
  popover: (
    <div className="flex flex-col items-center gap-1.5">
      <Button size="sm" variant="outline">
        Share
      </Button>
      <Floating className="w-56 p-3 text-xs text-muted-foreground">
        <span className="mb-2 block text-sm font-medium text-foreground">Share this page</span>
        Anyone with the link can view.
      </Floating>
    </div>
  ),
  sheet: (
    <div className="relative h-28 w-64 overflow-hidden border border-border bg-foreground/15">
      <div className="absolute inset-y-0 right-0 flex w-32 flex-col gap-2 border-l border-border bg-popover p-3">
        <span className="text-xs font-semibold">Filters</span>
        <div className="h-5 border border-input" />
        <div className="h-5 border border-input" />
        <div className="mt-auto h-5 bg-primary" />
      </div>
    </div>
  ),
  tooltip: (
    <div className="flex flex-col items-center gap-1.5">
      <Floating className="px-2.5 py-1.5 text-xs shadow-md">Notifications</Floating>
      <Button size="icon" variant="outline" aria-label="Notifications">
        <IconBell />
      </Button>
    </div>
  ),
  accordion: (
    <Accordion type="single" defaultValue="a" className={`${wide} border-t border-border`}>
      <AccordionItem value="a">
        <AccordionTrigger className="py-2 text-xs">Is it free?</AccordionTrigger>
        <AccordionContent className="pb-2 text-xs">Yes, under the MIT license.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger className="py-2 text-xs">Does it work with Vite?</AccordionTrigger>
      </AccordionItem>
    </Accordion>
  ),
  "arrow-link": <span className="text-sm font-medium text-link">Read the guide →</span>,
  breadcrumbs: <Breadcrumbs items={[{ label: "Docs" }, { label: "Components" }, { label: "Button" }]} />,
  collapsible: (
    <div className={`${wide} border border-border bg-card text-sm`}>
      <div className="flex items-center justify-between px-3 py-2 font-medium">
        3 files changed <IconChevronDown className="size-4 rotate-180 text-muted-foreground" />
      </div>
      <div className="border-t border-border px-3 py-2 font-mono text-xs text-muted-foreground">button.tsx</div>
    </div>
  ),
  "link-list": (
    <div className={`${wide} divide-y divide-border border-y border-border text-sm`}>
      {["Installation", "Theming", "Changelog"].map((text) => (
        <div key={text} className="flex items-center justify-between py-1.5 font-medium">
          {text} <IconArrowUpRight className="size-4 text-muted-foreground" />
        </div>
      ))}
    </div>
  ),
  pagination: <Pagination page={2} pageCount={3} labels={{ previous: "Prev" }} />,
  "search-trigger": <SearchTrigger placeholder="Search the docs" shortcut={false} className="w-56" />,
  "skip-link": (
    <div className="relative h-20 w-56 border border-border bg-card">
      <span className="absolute top-2 left-2 bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground ring-2 ring-focus-ring ring-offset-2 ring-offset-card">
        Skip to content
      </span>
    </div>
  ),
  steps: (
    <Steps className={wide}>
      <Step title="Create a workspace" status="complete" className="gap-3 pb-3!" />
      <Step title="Invite your team" status="current" className="gap-3" />
    </Steps>
  ),
  "tab-nav": (
    <TabNav aria-label="Settings" className={wide}>
      <TabNavLink active>Profile</TabNavLink>
      <TabNavLink>Billing</TabNavLink>
      <TabNavLink>Team</TabNavLink>
    </TabNav>
  ),
  "table-of-contents": (
    <div className="w-44 border-l border-separator text-xs">
      <div className="px-3 py-1.5 text-muted-foreground">Installation</div>
      <div className="-ml-px border-l-2 border-primary-500 bg-brand-wash px-3 py-1.5 font-medium text-link">Usage</div>
      <div className="px-3 py-1.5 text-muted-foreground">API reference</div>
    </div>
  ),
  tabs: (
    <Tabs defaultValue="preview">
      <TabsList aria-label="View">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  avatar: (
    <AvatarGroup aria-label="Reviewers" total={8}>
      {["AR", "BK", "CW"].map((name) => (
        <Avatar key={name}>
          <AvatarFallback>{name}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  ),
  "bar-list": (
    <BarList
      className={`${wide} gap-2`}
      items={[
        { label: "Search", value: 820 },
        { label: "Direct", value: 410 },
        { label: "Social", value: 190 },
      ]}
    />
  ),
  calendar: (
    <div className="border border-border bg-card p-2.5">
      <p className="mb-1.5 text-center text-xs font-semibold">November 2026</p>
      <div className="grid grid-cols-7 text-center text-[11px] leading-5">
        {Array.from({ length: 21 }, (_, day) => (
          <span key={day} className={`w-6 ${day === 11 ? "bg-primary text-primary-foreground" : ""}`}>
            {day + 1}
          </span>
        ))}
      </div>
    </div>
  ),
  "code-block": <CodeBlock code={'import { Button }\n  from "@aback-ui/ui";'} language="tsx" copyable={false} className="w-60 text-xs" />,
  "column-chart": (
    <div className="flex h-20 w-56 items-end gap-1.5 border-b border-border">
      {[30, 48, 40, 66, 58, 80, 72, 95].map((height, index) => (
        <div key={index} className={`flex-1 ${index === 7 ? "bg-primary-500" : "bg-primary-200 dark:bg-primary-800"}`} style={{ height: `${height}%` }} />
      ))}
    </div>
  ),
  countdown: <span className="font-mono text-2xl font-medium tabular-nums">12:48</span>,
  "description-list": (
    <DescriptionList className={wide}>
      <DescriptionListItem className="py-1.5">
        <DescriptionListTerm>Subtotal</DescriptionListTerm>
        <DescriptionListDetails>$48.00</DescriptionListDetails>
      </DescriptionListItem>
      <DescriptionListItem emphasis className="py-1.5">
        <DescriptionListTerm>Total</DescriptionListTerm>
        <DescriptionListDetails>$52.80</DescriptionListDetails>
      </DescriptionListItem>
    </DescriptionList>
  ),
  item: (
    <Item variant="outline" size="sm" className={wide}>
      <ItemMedia>
        <IconFolder />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Brand assets</ItemTitle>
        <ItemDescription className="text-xs">24 files, updated today</ItemDescription>
      </ItemContent>
    </Item>
  ),
  meter: (
    <div className={`flex flex-col gap-3 ${wide}`}>
      <Meter label="Storage" value={3.1} max={10} valueLabel="3.1 of 10 GB" />
      <Meter label="Seats" value={9} max={10} valueLabel="9 of 10" tone="warning" />
    </div>
  ),
  "relative-time": (
    <div className="flex flex-col gap-1.5 text-sm">
      <span>
        Deployed <span className="text-muted-foreground">3 minutes ago</span>
      </span>
      <span>
        Created <span className="text-muted-foreground">yesterday</span>
      </span>
    </div>
  ),
  stat: <Stat label="Launches" value="32" icon={<IconArrowUpRight />} trend={{ direction: "up", label: "+8 vs last week" }} className="w-56" />,
  "status-indicator": (
    <div className="flex flex-col gap-2 text-sm">
      <StatusIndicator tone="success">Live</StatusIndicator>
      <StatusIndicator tone="warning">Rolling out</StatusIndicator>
      <StatusIndicator tone="neutral">Planned</StatusIndicator>
    </div>
  ),
  table: (
    <Table className="w-64 text-xs">
      <TableHeader>
        <TableRow>
          <TableHead className="h-7">Plan</TableHead>
          <TableHead className="h-7" numeric>
            Seats
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="py-1.5">Starter</TableCell>
          <TableCell className="py-1.5" numeric>
            3
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="py-1.5">Growth</TableCell>
          <TableCell className="py-1.5" numeric>
            25
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
  "empty-state": (
    <EmptyState
      title={<span className="text-sm">No invoices yet</span>}
      description={<span className="text-xs">They appear after your first payment.</span>}
      className="w-64 gap-1 px-4! py-3!"
    />
  ),
  "page-header": (
    <PageHeader
      as="h3"
      size="sm"
      title="Members"
      description="4 people, 1 invite pending."
      actions={<Button size="sm">Invite</Button>}
      actionsPlacement="end"
      className="w-72 flex-row! justify-between"
    />
  ),
  "section-heading": <SectionHeading as="h3" size="sm" eyebrow="Pricing" title="Pay for what you use" className={wide} />,
  "share-buttons": (
    <div className="flex gap-1.5">
      {[IconMail, IconArrowUpRight, IconFile].map((Glyph, index) => (
        <Button key={index} size="icon-sm" variant="outline" aria-label="Share">
          <Glyph />
        </Button>
      ))}
    </div>
  ),
  "theme-toggle": (
    <div className="flex h-16 w-32 border border-border">
      <div className="flex flex-1 items-center justify-center bg-white text-lg text-black">☀</div>
      <div className="flex flex-1 items-center justify-center bg-black text-lg text-white">☾</div>
    </div>
  ),
};
