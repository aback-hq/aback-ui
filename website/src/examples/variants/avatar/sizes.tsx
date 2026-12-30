import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const sizes = ["xs", "sm", "default", "lg", "xl"] as const;

export function AvatarSizesExample() {
  return (
    <div className="flex items-center gap-3">
      {sizes.map((size) => (
        <Avatar key={size} size={size} role="img" aria-label="Noor Haddad">
          <AvatarFallback name="Noor Haddad" />
        </Avatar>
      ))}
    </div>
  );
}
