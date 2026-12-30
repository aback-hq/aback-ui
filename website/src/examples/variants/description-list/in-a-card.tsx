import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DescriptionList,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from "@/components/ui/description-list";

export function DescriptionListInCardExample() {
  return (
    <Card className="w-full max-w-sm gap-4 pb-2">
      <CardHeader>
        <CardTitle>Server</CardTitle>
      </CardHeader>
      <DescriptionList bordered={false} className="border-t border-border px-3">
        <DescriptionListItem>
          <DescriptionListTerm>Status</DescriptionListTerm>
          <DescriptionListDetails>
            <Badge variant="success" dot>
              Running
            </Badge>
          </DescriptionListDetails>
        </DescriptionListItem>
        <DescriptionListItem>
          <DescriptionListTerm>Memory</DescriptionListTerm>
          <DescriptionListDetails>4 GB</DescriptionListDetails>
        </DescriptionListItem>
        <DescriptionListItem>
          <DescriptionListTerm>Address</DescriptionListTerm>
          <DescriptionListDetails className="font-mono text-xs">192.0.2.14</DescriptionListDetails>
        </DescriptionListItem>
      </DescriptionList>
    </Card>
  );
}
