"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function TabsControlledExample() {
  const [tab, setTab] = useState("details");

  return (
    <Tabs value={tab} onValueChange={setTab} className="w-full max-w-md">
      <TabsList aria-label="New event">
        <TabsTrigger value="details">Details</TabsTrigger>
        <TabsTrigger value="guests">Guests</TabsTrigger>
      </TabsList>
      <TabsContent value="details" className="flex flex-col items-start gap-3">
        <p className="text-sm">Team lunch, December 11, 2026 at 12:30.</p>
        <Button size="sm" onClick={() => setTab("guests")}>
          Next: guests
        </Button>
      </TabsContent>
      <TabsContent value="guests" className="flex flex-col items-start gap-3">
        <p className="text-sm">6 people are invited.</p>
        <Button size="sm" variant="outline" onClick={() => setTab("details")}>
          Back to details
        </Button>
      </TabsContent>
    </Tabs>
  );
}
