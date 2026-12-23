import "./globals.css";
import type { Metadata, Viewport } from "next";

const title = "M S Enterprises | Window Blinds in Mumbai";
const description =
  "Roller, zebra, wooden, Venetian, vertical, bamboo and PVC blinds for homes, offices and industry. Mumbai.";

let metadataBase = new URL("https://www.msenterprises.live");
try {
  if (process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL.trim());
  }
} catch {}

export const viewport: Viewport = {
  themeColor: "#F7F4EE",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase,
  applicationName: "M S Enterprises",
  title,
  description,
  alternates: { canonical: "/" },
  keywords: [
    "window blinds Mumbai",
    "monsoon blinds Mumbai",
    "roller blinds",
    "zebra blinds",
    "wooden blinds",
    "motorised blinds",
    "Roman blinds",
    "printed roller blinds",
    "Kandivali East blinds",
    "M S Enterprises",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=3", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/images/favicon-16.png", type: "image/png", sizes: "16x16" },
      { url: "/images/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/images/favicon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/images/favicon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/images/favicon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon.ico?v=3"],
    apple: [{ url: "/images/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_IN",
    siteName: "M S Enterprises",
    url: "/",
    images: [
      {
        url: "/images/monsoon-blinds.jpg",
        width: 1200,
        height: 900,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/monsoon-blinds.jpg"],
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "M S Enterprises",
  url: metadataBase.origin,
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "M S Enterprises",
  description,
  url: metadataBase.origin,
  logo: {
    "@type": "ImageObject",
    url: `${metadataBase.origin}/images/favicon-512.png`,
    width: 512,
    height: 512,
  },
  image: `${metadataBase.origin}/images/monsoon-blinds.jpg`,
  telephone: "+919920142480",
  email: "msenterprises85@gmail.com",
  foundingDate: "2003",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Room No. D/560/20-24, Society Chawl, Hanuman Nagar, Akurli Road, Kandivali East",
    addressLocality: "Mumbai",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  areaServed: "Mumbai",
  geo: {
    "@type": "GeoCoordinates",
    latitude: 19.1993333,
    longitude: 72.8665278,
  },
  hasMap: "https://www.google.com/maps/place/19%C2%B011'57.6%22N+72%C2%B051'59.5%22E/@19.1993333,72.8665278,17z/data=!3m1!4b1!4m4!3m3!8m2!3d19.1993333!4d72.8665278",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta
          name="google-site-verification"
          content="MlCKZMDa4h8Om62EVf-P33QK-N14qvT3cpceorlruy8"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=DM+Sans:wght@400;500&display=swap"
          referrerPolicy="no-referrer"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([websiteSchema, localBusinessSchema]).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body className="bg-ivory text-ink font-sans">{children}</body>
    </html>
  );
}
