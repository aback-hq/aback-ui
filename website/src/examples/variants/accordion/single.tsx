import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const questions = [
  { q: "Can I change my plan later?", a: "Yes. The new price starts with your next invoice." },
  { q: "Do you offer refunds?", a: "Yes, within 14 days of the first payment." },
  { q: "Where is my data stored?", a: "In the region you choose when you create a workspace." },
];

export function AccordionSingleExample() {
  return (
    <Accordion type="single" collapsible className="w-full max-w-md">
      {questions.map(({ q, a }) => (
        <AccordionItem key={q} value={q}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
