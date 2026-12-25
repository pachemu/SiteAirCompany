import { domainToASCII } from "node:url";

const FALLBACK_UNICODE_DOMAIN = "кондиционеры-в-крыму.рф";
const DEFAULT_PROTOCOL = "https";
const configuredHost = process.env.NEXT_PUBLIC_SITE_HOST?.trim();

export const SITE_HOST = domainToASCII(
  configuredHost && configuredHost.length > 0
    ? configuredHost
    : FALLBACK_UNICODE_DOMAIN,
);

export const SITE_URL = new URL(`${DEFAULT_PROTOCOL}://${SITE_HOST}`);

export const BUSINESS_ID = `${SITE_URL}#business`;
export const BRAND_NAME = "Кондиционеры в Крыму";

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Кондиционеры в Симферополе и Крыму: продажа и установка",
};

/** Абсолютный канонический URL; у страниц всегда слэш на конце (trailingSlash). */
export function pageUrl(path: string) {
  return new URL(`${path.replace(/\/+$/, "")}/`, SITE_URL).toString();
}

