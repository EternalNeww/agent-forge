import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { requestIp } from "@/lib/ip-hash";

describe("requestIp", () => {
  it("prefers x-real-ip from nginx", () => {
    const ip = requestIp(
      new Request("http://example.com", {
        headers: {
          "x-real-ip": "203.0.113.44",
          "x-forwarded-for": "10.9.9.9, 203.0.113.44",
        },
      }),
    );
    assert.equal(ip, "203.0.113.44");
  });

  it("uses the last x-forwarded-for hop when x-real-ip is absent", () => {
    const ip = requestIp(
      new Request("http://example.com", {
        headers: { "x-forwarded-for": "10.9.9.9, 198.51.100.77" },
      }),
    );
    assert.equal(ip, "198.51.100.77");
  });

  it("ignores a spoofed client prefix when the proxy appended a real hop", () => {
    const ip = requestIp(
      new Request("http://example.com", {
        headers: { "x-forwarded-for": "10.9.9.9" },
      }),
    );
    assert.equal(ip, "10.9.9.9");
  });

  it("falls back to local without proxy headers", () => {
    assert.equal(requestIp(new Request("http://example.com")), "local");
  });
});