"use client";

import { useRef, useState } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export function InputGroupSearchExample() {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function clear() {
    setQuery("");
    input.current?.focus();
  }

  return (
    <InputGroup className="max-w-xs">
      <InputGroupAddon variant="inline">
        <IconSearch aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        aria-label="Search orders"
        placeholder="Order number or name"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {query ? (
        <InputGroupAddon align="end" variant="inline">
          <Button variant="ghost" size="icon-xs" aria-label="Clear search" onClick={clear}>
            <IconX aria-hidden="true" />
          </Button>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
