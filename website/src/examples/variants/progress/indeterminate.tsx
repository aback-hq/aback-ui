import { Progress } from "@/components/ui/progress";

export function ProgressIndeterminateExample() {
  return (
    <div className="w-full max-w-sm">
      <Progress value={null} label="Connecting to the database" showValue indeterminateLabel="Please wait" />
    </div>
  );
}
