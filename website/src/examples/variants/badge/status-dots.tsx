import { Badge } from "@/components/ui/badge";

const services = [
  { name: "API", status: "Operational", variant: "success" },
  { name: "Webhooks", status: "Delayed", variant: "warning" },
  { name: "File storage", status: "Down", variant: "danger" },
  { name: "Search", status: "Paused", variant: "muted" },
] as const;

export function BadgeStatusDotsExample() {
  return (
    <ul className="w-full max-w-sm divide-y divide-border border border-border">
      {services.map((service) => (
        <li key={service.name} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
          {service.name}
          <Badge variant={service.variant} dot>
            {service.status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
