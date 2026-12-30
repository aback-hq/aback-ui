import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function PageHeaderLandingExample() {
  // Leave out `as` on a real page, so the title is the page's h1.
  return (
    <PageHeader
      as="h3"
      size="lg"
      className="w-full"
      eyebrow="Open source"
      title="Interface parts you can own"
      description="Install a component, read its source, and change what you need."
      actions={
        <>
          <Button asChild size="lg">
            <a href="/docs/installation">Get started</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="/docs/components">See the components</a>
          </Button>
        </>
      }
    />
  );
}
