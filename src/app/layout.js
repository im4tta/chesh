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

export const metadata = {
  title: "ចេះ Chesh — សៀវភៅរៀនភាសាខ្មែរ",
  description: "Khmer picture books that read themselves aloud, with flashcards. Free, offline, no accounts.",
  manifest: `${basePath}/assets/site.webmanifest`,
  icons: {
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
  themeColor: "#dcefe9",
};

export default function RootLayout({ children }) {
  return (
    <html lang="km" className={`${kantumruy.variable} ${battambang.variable}`}>
      <body>{children}</body>
    </html>
  );
}
