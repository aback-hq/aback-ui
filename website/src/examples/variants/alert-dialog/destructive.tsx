"use client";

import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function AlertDialogDestructiveExample() {
  const [connected, setConnected] = useState(true);

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">{connected ? "Remove domain" : "Domain removed"}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove shop.example.com?</AlertDialogTitle>
          <AlertDialogDescription>Visitors to this address will see an error page.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep domain</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => setConnected(false)}>
            Remove domain
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
