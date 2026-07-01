import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "Sanije & Arjanit | Ftesë Fejese",
  description:
    "Ftesë digjitale elegante për ceremoninë e fejesës së Sanije dhe Arjanit më 27 Korrik 2026 në Villa Lux.",
  applicationName: "Sanije & Arjanit",
  authors: [{ name: "Sanije & Arjanit" }],
  openGraph: {
    title: "Sanije & Arjanit | Ftesë Fejese",
    description:
      "Ju ftojmë me zemër në ceremoninë e fejesës sonë, më 27 Korrik 2026.",
    type: "website",
    locale: "sq_AL",
    images: [
      {
        url: "/media/romantic-floral-backdrop.png",
        width: 1024,
        height: 1536,
        alt: "Dekor floral elegant për ftesën e fejesës"
      }
    ]
  },
  robots: {
    index: true,
    follow: true
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#27354a"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
