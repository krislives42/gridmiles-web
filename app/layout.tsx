import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GridMiles | Smarter EV Ownership Decisions",
  description:
    "Compare electric vehicles, charging costs, tariffs, towing capability, and real-world ownership costs.",

  openGraph: {
    title: "GridMiles | Smarter EV Ownership Decisions",
    description:
      "Compare electric vehicles, charging costs, tariffs, towing capability, and real-world ownership costs.",
    url: "https://gridmiles.co.uk",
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
    title: "GridMiles | Smarter EV Ownership Decisions",
    description:
      "Compare EVs, charging costs, tariffs, towing capability, and ownership costs.",
    images: ["/og-image.png"],
  },
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >

      <body className="min-h-full flex flex-col">{children}</body>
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
    </html>
  );
}
