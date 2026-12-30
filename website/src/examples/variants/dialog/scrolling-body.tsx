import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader,
  DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";

const regions = ["Andes", "Baltic", "Caribbean", "Danube", "East Africa", "Gulf", "Iberia", "Levant"];

export function DialogScrollingBodyExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Choose regions</Button>
      </DialogTrigger>
      <DialogContent size="sm" className="max-h-96">
        <DialogHeader>
          <DialogTitle>Regions</DialogTitle>
          <DialogDescription>The report covers every region you choose.</DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-5">
          {regions.map((region) => (
            <Field key={region} orientation="horizontal" label={region} description="Sales and returns">
              <Checkbox defaultChecked />
            </Field>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Apply</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
