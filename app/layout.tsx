import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import ServiceWorkerRegister from "@/app/components/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GridMiles | Smarter EV Ownership Decisions",
    template: "%s | GridMiles",
  },
  description:
    "Compare electric vehicles, calculate charging costs, discover the cheapest EV tariffs and make smarter ownership decisions using independent UK data.",
  metadataBase: new URL("https://www.gridmiles.co.uk"),
  keywords: [
    "EV calculator",
    "electric vehicle comparison",
    "EV charging costs",
    "EV ownership",
    "EV tariffs",
    "EV towing",
    "UK EVs",
    "electric cars UK",
    "EV running costs",
    "GridMiles",
  ],
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: {
      default: "GridMiles | Smarter EV Ownership Decisions",
      template: "%s | GridMiles",
    },
    description:
      "Compare electric vehicles, calculate charging costs, discover the cheapest EV tariffs and make smarter ownership decisions using independent UK data.",
    url: "https://www.gridmiles.co.uk",
    siteName: "GridMiles",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "GridMiles - Smarter EV Ownership Decisions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: {
      default: "GridMiles | Smarter EV Ownership Decisions",
      template: "%s | GridMiles",
    },
    description:
      "Compare EVs, charging costs, tariffs, towing capability, and ownership costs.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "GridMiles",
  url: "https://www.gridmiles.co.uk",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  inLanguage: "en-GB",
  description:
    "Compare electric vehicles, calculate charging costs, discover the cheapest EV tariffs and make smarter ownership decisions using independent UK data.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "GBP",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <ServiceWorkerRegister />
        <Analytics />
        <Script
          id="ms-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;
                  t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];
                  y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "zkxc4p9muu");
            `,
          }}
        />
        <GoogleAnalytics gaId="G-F1R0FTESZ2" />
      </body>
    </html>
  );
}
