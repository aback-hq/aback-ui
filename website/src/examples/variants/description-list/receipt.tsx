import {
  DescriptionList,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from "@/components/ui/description-list";

const lines = [
  { label: "Desk lamp", amount: "$64.00" },
  { label: "Delivery", amount: "$6.00" },
  { label: "Welcome discount", amount: "-$10.00", tone: "success" as const },
];

export function DescriptionListReceiptExample() {
  return (
    <DescriptionList aria-label="Receipt" className="w-full max-w-xs">
      {lines.map((line) => (
        <DescriptionListItem key={line.label}>
          <DescriptionListTerm>{line.label}</DescriptionListTerm>
          <DescriptionListDetails tone={line.tone}>{line.amount}</DescriptionListDetails>
        </DescriptionListItem>
      ))}
      <DescriptionListItem emphasis>
        <DescriptionListTerm>Total paid</DescriptionListTerm>
        <DescriptionListDetails>$60.00</DescriptionListDetails>
      </DescriptionListItem>
    </DescriptionList>
  );
}
