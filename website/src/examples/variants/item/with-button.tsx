"use client";

import { useState } from "react";
import { IconMail } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";

export function ItemWithButtonExample() {
  const [connected, setConnected] = useState(false);

  return (
    <Item variant="outline" align="center" className="w-full max-w-md">
      <ItemMedia>
        <IconMail aria-hidden="true" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Email inbox</ItemTitle>
        <ItemDescription>{connected ? "Connected" : "Turn messages into tickets."}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button
          size="sm"
          variant="outline"
          aria-label={connected ? "Disconnect email inbox" : "Connect email inbox"}
          onClick={() => setConnected(!connected)}
        >
          {connected ? "Disconnect" : "Connect"}
        </Button>
      </ItemActions>
    </Item>
  );
}
