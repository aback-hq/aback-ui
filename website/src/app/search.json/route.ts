import { searchItems } from "@/data/search";

// The search index is a file the dialog fetches the first time it is wanted,
// so no page carries it in its JavaScript.
export const dynamic = "force-static";

export function GET() {
  return Response.json(searchItems);
}
