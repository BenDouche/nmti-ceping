import type { Metadata } from "next";
import { SITE, SITE_URL } from "./constants";

type SeoInput = {
  title: string;
  description?: string;
  path?: string;
  noindex?: boolean;
  keywords?: string[];
};

export function buildMetadata({
  title,
  description = SITE.description,
  path = "/",
  noindex = false,
  keywords,
}: SeoInput): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    keywords: keywords ?? [...SITE.keywords],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      locale: "zh_CN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}