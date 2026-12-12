import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/site";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-cairo",
});

export const viewport: Viewport = {
  themeColor: "#246b50",
};

export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL
    ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) }
    : {}),
  title: {
    default: "محلّي | موقعك الإلكتروني يبدأ من هنا",
    template: "%s | محلّي",
  },
  description: siteConfig.description,
  applicationName: siteConfig.nameEn,
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: siteConfig.name,
    title: "محلّي | مواقع احترافية للمشروعات المحلية",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "محلّي | مواقع احترافية للمشروعات المحلية",
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
