import { buildJsonSchema } from "@/lib/build-spec";

export function GET() {
  return Response.json(buildJsonSchema, {
    headers: { "content-disposition": "inline; filename=schema.json" },
  });
}
