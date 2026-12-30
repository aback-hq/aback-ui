import { LocalTime } from "@/components/ui/relative-time";

const sessions = [
  { title: "Opening talk", at: "2026-12-14T09:00:00Z" },
  { title: "Workshop", at: "2026-12-14T13:30:00Z" },
];

export function RelativeTimeLocalExample() {
  return (
    <ul className="w-full max-w-md divide-y divide-border border border-border text-sm">
      {sessions.map((session) => (
        <li key={session.at} className="flex flex-wrap justify-between gap-x-4 px-4 py-3">
          {session.title}
          <LocalTime date={session.at} className="text-muted-foreground" />
        </li>
      ))}
    </ul>
  );
}
