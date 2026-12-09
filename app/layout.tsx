import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/600.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/syne/700.css";
import "@fontsource/syne/800.css";
import type { Metadata, Viewport } from "next";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { SITE_METADATA } from "@/content/data";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#04060B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_METADATA.url),
  title: SITE_METADATA.title,
  description: SITE_METADATA.description,
  keywords: [
    "Haneet Singh",
    "Software Engineer",
    "Backend Engineer",
    "Distributed Systems",
    "Event-Driven Architecture",
    "Python",
    "FastAPI",
    "Java",
    "Spring Boot",
    "Apache Kafka",
    "RabbitMQ",
    "Mumbai",
  ],
  authors: [{ name: SITE_METADATA.author, url: SITE_METADATA.linkedinUrl }],
  creator: SITE_METADATA.author,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_METADATA.url,
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
    siteName: "Haneet Singh — The Event Stream",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_METADATA.title,
    description: SITE_METADATA.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_METADATA.author,
    jobTitle: SITE_METADATA.jobTitle,
    url: SITE_METADATA.url,
    email: `mailto:${SITE_METADATA.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mumbai",
      addressCountry: "IN",
    },
    sameAs: [SITE_METADATA.linkedinUrl, SITE_METADATA.githubUrl],
    knowsAbout: [
      "Python",
      "FastAPI",
      "Java",
      "Spring Boot",
      "Apache Kafka",
      "RabbitMQ",
      "Distributed Systems",
      "Event-Driven Architecture",
      "MongoDB",
      "PostgreSQL",
      "Redis",
    ],
  };

  return (
    <html lang="en" className="dark">
      <body className="bg-abyss text-slate-100 antialiased selection:bg-cyan/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-lg focus:bg-cyan focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-abyss"
        >
          Skip to main content
        </a>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
