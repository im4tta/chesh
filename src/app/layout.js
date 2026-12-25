import { Battambang, Kantumruy_Pro } from "next/font/google";
import "./globals.css";

// One family for the whole interface: Khmer and Latin drawn to match.
const kantumruy = Kantumruy_Pro({
  variable: "--font-ui",
  subsets: ["khmer", "latin"],
  weight: ["500", "700"],
});

// Letters use the traditional book shapes children meet at school.
const battambang = Battambang({
  variable: "--font-letter",
  subsets: ["khmer"],
  weight: ["400", "700"],
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const share = { url: `${basePath}/assets/share.jpg`, width: 1200, height: 630 };

export const metadata = {
  metadataBase: new URL("https://im4tta.github.io"),
  title: "ចេះ Chesh — សៀវភៅរៀនភាសាខ្មែរ",
  description: "Khmer stories and games that talk, for children. Free, offline, no accounts.",
  manifest: `${basePath}/assets/site.webmanifest`,
  openGraph: { images: [share] },
  twitter: { card: "summary_large_image", images: [share] },
  icons: {
    icon: { url: `${basePath}/assets/favicon-48.png`, sizes: "48x48", type: "image/png" },
    apple: `${basePath}/assets/apple-touch-icon.png`,
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Chesh",
    "mobile-web-app-capable": "yes",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7efe3",
};

export default function RootLayout({ children }) {
  return (
    <html lang="km" className={`${kantumruy.variable} ${battambang.variable}`}>
      <body>{children}</body>
    </html>
  );
}
