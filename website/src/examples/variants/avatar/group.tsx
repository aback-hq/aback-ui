import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";

const editors = ["Asha Menon", "Tomas Lind", "Yuki Arai", "Noor Haddad", "Emil Varga"];

export function AvatarGroupExample() {
  return (
    <AvatarGroup aria-label="Editors" max={3}>
      {editors.map((name) => (
        <Avatar key={name} role="img" aria-label={name}>
          <AvatarFallback name={name} />
        </Avatar>
      ))}
    </AvatarGroup>
  );
}
