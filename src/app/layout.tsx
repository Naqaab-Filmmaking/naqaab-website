import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import { site } from "@/content/site";
import { getSiteSettings } from "@/lib/cms";
import "./globals.css";

const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { description } = await getSiteSettings();
  return {
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    title: { default: `${site.name} · ${site.college}`, template: `%s · ${site.short}` },
    description,
    openGraph: {
      title: site.name,
      description,
      images: ["/media/brand/keyart-gold-mask.jpg"],
      type: "website",
    },
    icons: { icon: "/media/brand/mask.png" },
  };
}

export const viewport: Viewport = { themeColor: "#080706" };

/**
 * Root layout: only the document shell, font and metadata.
 * The public site's chrome (top bar, rail, smooth scroll, footer) lives in `app/(site)/layout.tsx`,
 * so `/studio` (Naqaab Studio) renders full-screen without it.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
