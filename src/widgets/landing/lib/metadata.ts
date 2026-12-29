import type { Metadata } from "next";

import { BRAND_NAME, OG_IMAGE } from "@/shared/config/site";

export function landingMetadata({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: BRAND_NAME,
      images: [OG_IMAGE],
      locale: "ru_RU",
      type: "website",
    },
  };
}
