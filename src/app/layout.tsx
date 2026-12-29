import type { Metadata } from "next";
import { PT_Serif } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";

import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import { MobileCta } from "@/widgets/mobile-cta";
import { AcCalculator } from "@/widgets/ac-calculator/ui/ac-calculator";

import "./globals.css";
import { Metrica } from "@/widgets/metrica/metrica";
import { EMAIL, PHONE_E164 } from "@/shared/config/contacts";
import { BRAND_NAME, BUSINESS_ID, OG_IMAGE, SITE_URL } from "@/shared/config/site";

const ptSerif = PT_Serif({
  subsets: ["cyrillic", "latin"],
  weight: "400",
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: "Купить кондиционер в Симферополе | Кондиционеры в Крыму",
    template: "%s | Кондиционеры Симферополь",
  },
  description:
    "Купить кондиционер в Симферополе по выгодным ценам. Широкий выбор кондиционеров в Крыму. Установка кондиционеров в Симферополе и Крыму.",
  keywords: [
    "купить кондиционер",
    "цена",
    "купить в симферополе",
    "купить в крыму",
    "кондиционеры симферополь",
    "кондиционеры в крыму",
    "установка кондиционера",
    "установка в симферополе",
  ],
  authors: [{ name: "ИП Ионин Алексей Иванович" }],
  creator: "Ионин Алексей Иванович",
  publisher: "Кондиционеры в Крыму, ИП Ионин Алексей Иванович",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    siteName: BRAND_NAME,
    images: [OG_IMAGE],
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HVACBusiness",
    "@id": BUSINESS_ID,
    name: BRAND_NAME,
    image: new URL(OG_IMAGE.url, SITE_URL).toString(),
    description:
      "Продажа и профессиональная установка кондиционеров в Симферополе и Крыму",
    url: SITE_URL.toString(),
    telephone: PHONE_E164,
    email: EMAIL,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Симферополь",
      addressRegion: "Республика Крым",
      addressCountry: "RU",
    },
    areaServed: [
      { "@type": "City", name: "Симферополь" },
      { "@type": "AdministrativeArea", name: "Республика Крым" },
    ],
    priceRange: "$$",
    makesOffer: {
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: "Установка кондиционеров" },
    },
  };

  return (
    <html lang="ru" className={`h-full antialiased ${ptSerif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Metrica />
        <AntdRegistry>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <AcCalculator />
          <MobileCta />
        </AntdRegistry>
      </body>
    </html>
  );
}
