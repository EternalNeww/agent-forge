import type { Metadata } from "next";
import { site } from "@/config/site";

export function absoluteUrl(path = "/") {
  return new URL(path.startsWith("/") ? path : `/${path}`, site.url).toString();
}

export function pageMetadata({
  title,
  description,
  path = "/",
  index = true,
}: {
  title: string;
  description: string;
  path?: string;
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    ...(index ? {} : { robots: { index: false, follow: false } }),
  };
}