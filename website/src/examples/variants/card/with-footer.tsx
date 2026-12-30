import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function CardWithFooterExample() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Starter plan</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 text-sm">
        <p className="text-3xl font-semibold tabular-nums">
          $12 <span className="text-sm font-normal text-muted-foreground">per month</span>
        </p>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-muted-foreground">
          <li>3 projects</li>
          <li>10 GB of storage</li>
          <li>Email support</li>
        </ul>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <a href="/docs/installation">Choose Starter</a>
        </Button>
      </CardFooter>
    </Card>
  );
}
