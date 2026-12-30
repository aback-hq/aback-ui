import { IconChevronRight, IconPalette, IconTerminal2 } from "@tabler/icons-react";

import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";

const links = [
  { href: "/docs/cli", title: "Command line", text: "Add and update components.", icon: IconTerminal2 },
  { href: "/docs/tokens", title: "Design tokens", text: "Every color and size.", icon: IconPalette },
];

export function ItemLinkCardsExample() {
  return (
    <ul className="flex w-full max-w-md flex-col gap-3">
      {links.map(({ href, title, text, icon: Icon }) => (
        <li key={href}>
          <Item asChild variant="outline" align="center">
            <a href={href}>
              <ItemMedia>
                <Icon aria-hidden="true" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{title}</ItemTitle>
                <ItemDescription>{text}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <IconChevronRight aria-hidden="true" />
              </ItemActions>
            </a>
          </Item>
        </li>
      ))}
    </ul>
  );
}
