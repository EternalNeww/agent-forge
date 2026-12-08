import { createHash } from "crypto";
import { headers } from "next/headers";

export function hashIp(ip: string) {
  const salt = process.env.AUTH_SECRET || "agenticsfoundry-copy";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** Client IP as set by our reverse proxy (nginx). Do not use the first X-Forwarded-For hop. */
export function requestIp(request: Request) {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    if (hops.length) return hops[hops.length - 1]!;
  }

  return "local";
}

export async function requestIpFromServer() {
  const headerList = await headers();
  return requestIp(new Request("http://internal.local", { headers: headerList }));
}

export function assertBodySize(request: Request, maxBytes: number) {
  const raw = request.headers.get("content-length");
  if (!raw) return true;
  const length = Number(raw);
  return Number.isFinite(length) && length >= 0 && length <= maxBytes;
}