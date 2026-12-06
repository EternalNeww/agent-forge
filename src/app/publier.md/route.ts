import { documentCache, publishDocument } from "@/lib/share-doc";

export function GET() {
  return new Response(publishDocument(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": documentCache,
    },
  });
}
