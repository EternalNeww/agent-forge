import { cookies } from "next/headers";

export async function actorId() {
  const jar = await cookies();
  const existing = jar.get("af_actor")?.value;
  if (existing) return existing;
  const created = crypto.randomUUID();
  jar.set("af_actor", created, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return created;
}
