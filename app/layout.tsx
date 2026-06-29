import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ortak Takip · ECY & YG",
  description:
    "Enes Cemil Yağcı & Yusuf Güder — paylaşımlı, interaktif iş takip çizelgesi. Ortak işler, görüşmeler, ödemeler ve potansiyel müşteriler tek panelde.",
};

export const viewport: Viewport = {
  themeColor: "#f43f5e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={jakarta.variable}>
      <body className="font-sans antialiased text-ink">{children}</body>
    </html>
  );
}
