import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Grolyx — Daily operations, in focus", template: "%s · Grolyx" },
  description: "One clear view of every business. Daily reporting and analytics for multi-business teams.",
  icons: { icon: "/grolyx-mark.png?v=5d7a229" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf8ef",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
