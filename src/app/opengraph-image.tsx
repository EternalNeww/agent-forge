import { site } from "@/config/site";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og/image";

export const alt = site.name;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: site.tagline });
}