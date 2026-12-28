import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";

const bodyFont = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
});

const displayFont = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  preload: false,
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: "PesaVault: Simulated Wallet & Savings Demo",
  description:
    "An independent student demo featuring simulated wallet, savings, M-Pesa-style payments and virtual card interfaces. Not affiliated with Safaricom or Visa.",
  openGraph: {
    title: "PesaVault: Simulated Wallet & Savings Demo",
    description:
      "An independent student demo featuring simulated wallet, savings, M-Pesa-style payments and virtual card interfaces. Not affiliated with Safaricom or Visa.",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "PesaVault: Simulated Wallet & Savings Demo",
    description:
      "An independent student demo featuring simulated wallet, savings, M-Pesa-style payments and virtual card interfaces. Not affiliated with Safaricom or Visa.",
  },
};


export const viewport: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${displayFont.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#090D16] font-sans text-slate-50 selection:bg-[#10B981]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
