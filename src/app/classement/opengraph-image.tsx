import { ogContentType, ogSize, renderOgImage } from "@/lib/og/image";

export const alt = "Classement — AgenticsFoundry";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Classement" });
}