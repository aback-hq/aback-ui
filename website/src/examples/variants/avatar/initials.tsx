import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const people = ["Asha Menon", "Tomas Lind", "yuki.arai@example.com"];

export function AvatarInitialsExample() {
  return (
    <ul className="flex flex-col gap-3">
      {people.map((person) => (
        <li key={person} className="flex items-center gap-3 text-sm">
          <Avatar aria-hidden="true">
            <AvatarFallback name={person} />
          </Avatar>
          {person}
        </li>
      ))}
    </ul>
  );
}
