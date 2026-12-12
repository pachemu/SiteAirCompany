import type { Metadata } from "next";
import localFont from "next/font/local";

import "antd/dist/reset.css";

import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import { AcCalculator } from "@/widgets/ac-calculator/ui/ac-calculator";

import "./globals.css";
import { Metrica } from "@/widgets/metrica/metrica";

const anthropicSerif = localFont({
  src: [
    {
      path: "../../public/fonts/Anthropic Serif-fontiko/AnthropicSerif-Display-Regular-Static.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Anthropic Serif-fontiko/AnthropicSerif-Display-Medium-Static.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Anthropic Serif-fontiko/AnthropicSerif-Display-Semibold-Static.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/Anthropic Serif-fontiko/AnthropicSerif-Display-RegularItalic-Static.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://кондиционеры-в-крыму.рф"),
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
  publisher: "Кондиционеры в Крыму ИП Ионин Алексей Иванович",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Купить кондиционер в Симферополе | Кондиционеры в Крыму",
    description:
      "Купить кондиционер в Симферополе по выгодным ценам. Широкий выбор кондиционеров в Крыму. Установка кондиционеров в Симферополе и Крыму.",
    url: "https://кондиционеры-в-крыму.рф",
    siteName: "Кондиционеры в Крыму",
    images: [
      {
        url: "/images/products/conditioner_air.png",
        width: 1200,
        height: 630,
        alt: "Кондиционеры в Симферополе",
      },
    ],
    locale: "ru_RU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Купить кондиционер в Симферополе | Кондиционеры в Крыму",
    description:
      "Купить кондиционер в Симферополе по выгодным ценам. Широкий выбор кондиционеров в Крыму.",
    images: ["/images/products/conditioner_air.png"],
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
    "@id": "https://xn-----elcgfranhucdie6ae6c2b9ff.xn--p1ai/#business",
    name: "Кондиционеры в Крыму",
    image:
      "https://xn-----elcgfranhucdie6ae6c2b9ff.xn--p1ai/images/products/conditioner_air.png",
    description:
      "Продажа и профессиональная установка кондиционеров в Симферополе и Крыму",
    url: "https://xn-----elcgfranhucdie6ae6c2b9ff.xn--p1ai",
    telephone: "+7-978-839-02-72",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Симферополь",
      addressRegion: "Республика Крым",
      addressCountry: "RU",
    },
    areaServed: [
      {
        "@type": "City",
        name: "Симферополь",
      },
      {
        "@type": "AdministrativeArea",
        name: "Республика Крым",
      },
    ],
    priceRange: "$$",
    service: {
      "@type": "Service",
      name: "Установка кондиционеров",
      provider: {
        "@type": "HVACBusiness",
        "@id":
          "https://xn-----elcgfranhucdie6ae6c2b9ff.xn--p1ai/#business",
        name: "Кондиционеры в Крыму",
      },
    },
  };

  return (
    <html lang="ru" className={`h-full antialiased ${anthropicSerif.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Metrica />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <AcCalculator />
      </body>
    </html>
  );
}
