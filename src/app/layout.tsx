import type { Metadata } from "next";
import { connection } from "next/server";
import { Playfair_Display, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { readPublished } from "@/lib/cms/content";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair-display",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const published = await readPublished().catch(() => null);
  if (!published) return { metadataBase: new URL(siteConfig.url), title: siteConfig.title };
  const { profile, settings } = published;
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: profile.name,
      template: `%s | ${profile.name}`,
    },
    description: settings.description,
    openGraph: {
      title: settings.seoTitle,
      description: settings.description,
      siteName: settings.seoTitle,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: settings.seoTitle,
      description: settings.description,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${playfairDisplay.variable}`}
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
