import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

export function SectionHeadingWithActionExample() {
  return (
    <SectionHeading
      as="h3"
      className="w-full"
      title="Guides"
      description="Short walkthroughs for common tasks."
      action={
        <Button asChild variant="outline">
          <a href="/blog">View all guides</a>
        </Button>
      }
    />
  );
}
