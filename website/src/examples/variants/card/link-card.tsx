import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const guides = [
  { href: "/docs/theming", title: "Theming", text: "Change colors and fonts with CSS variables." },
  { href: "/docs/dark-mode", title: "Dark mode", text: "Follow the system or let people choose." },
];

export function CardLinkExample() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      {guides.map((guide) => (
        <Card key={guide.href} className="relative transition-colors hover:border-foreground/30">
          <CardHeader>
            <CardTitle>
              <a href={guide.href} className="after:absolute after:inset-0">
                {guide.title}
              </a>
            </CardTitle>
            <CardDescription>{guide.text}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
