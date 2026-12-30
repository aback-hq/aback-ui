import { Alert, AlertDescription } from "@/components/ui/alert";

export function AlertIconsExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert variant="info" icon>
        <AlertDescription>Backups run every night at 02:00 UTC.</AlertDescription>
      </Alert>
      <Alert variant="success" icon>
        <AlertDescription>Your email address is confirmed.</AlertDescription>
      </Alert>
      <Alert variant="warning" icon>
        <AlertDescription>Your card expires at the end of this month.</AlertDescription>
      </Alert>
      <Alert variant="destructive" icon>
        <AlertDescription>The last payment was declined.</AlertDescription>
      </Alert>
    </div>
  );
}
