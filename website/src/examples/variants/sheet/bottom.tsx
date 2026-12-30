"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";

const orders = ["Newest first", "Oldest first", "Price, low to high", "Price, high to low"];

export function SheetBottomExample() {
  const [order, setOrder] = useState(orders[0]);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Sort: {order}</Button>
      </SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Sort products</SheetTitle>
          <SheetDescription>The list updates as soon as you choose.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-2">
          {orders.map((option) => (
            <SheetClose key={option} asChild>
              <Button
                variant={option === order ? "secondary" : "ghost"}
                aria-pressed={option === order}
                className="justify-start"
                onClick={() => setOrder(option)}
              >
                {option}
              </Button>
            </SheetClose>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
