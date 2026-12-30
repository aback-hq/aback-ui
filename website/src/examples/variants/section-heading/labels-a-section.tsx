import { SectionHeading } from "@/components/ui/section-heading";

export function SectionHeadingLabelsExample() {
  return (
    <section aria-labelledby="recent-orders" className="flex w-full max-w-xl flex-col gap-4">
      <SectionHeading
        as="h3"
        size="sm"
        headingId="recent-orders"
        title="Recent orders"
        description="The last three orders in this shop."
      />
      <ul className="divide-y divide-border border border-border text-sm">
        <li className="px-4 py-2.5">Order 1042, two items</li>
        <li className="px-4 py-2.5">Order 1041, one item</li>
        <li className="px-4 py-2.5">Order 1040, five items</li>
      </ul>
    </section>
  );
}
