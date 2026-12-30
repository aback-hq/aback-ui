import { Field } from "@/components/ui/field";
import {
  Listbox,
  ListboxContent,
  ListboxGroup,
  ListboxItem,
  ListboxLabel,
  ListboxTrigger,
  ListboxValue,
} from "@/components/ui/listbox";

const groups = [
  { name: "Sans serif", fonts: ["Grotesk", "Humanist"] },
  { name: "Serif", fonts: ["Old style", "Slab"] },
  { name: "Monospace", fonts: ["Typewriter"] },
];

export function ListboxGroupedExample() {
  return (
    <Field className="w-full max-w-xs" label="Heading font">
      <Listbox name="font" defaultValue="Humanist">
        <ListboxTrigger>
          <ListboxValue />
        </ListboxTrigger>
        <ListboxContent>
          {groups.map((group) => (
            <ListboxGroup key={group.name}>
              <ListboxLabel>{group.name}</ListboxLabel>
              {group.fonts.map((font) => (
                <ListboxItem key={font} value={font}>
                  {font}
                </ListboxItem>
              ))}
            </ListboxGroup>
          ))}
        </ListboxContent>
      </Listbox>
    </Field>
  );
}
