import { createHash } from "crypto";

export function hashIp(ip: string) {
  const salt = process.env.AUTH_SECRET || "agenticsfoundry-copy";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

export function requestIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
