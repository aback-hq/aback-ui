import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const filters = [
  { name: "Size", options: "Small, medium, large" },
  { name: "Material", options: "Cotton, linen, wool" },
  { name: "Color", options: "Black, sand, green" },
];

export function AccordionMultipleExample() {
  return (
    <Accordion type="multiple" defaultValue={["Size", "Color"]} className="w-full max-w-xs">
      {filters.map((filter) => (
        <AccordionItem key={filter.name} value={filter.name}>
          <AccordionTrigger>{filter.name}</AccordionTrigger>
          <AccordionContent>{filter.options}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
