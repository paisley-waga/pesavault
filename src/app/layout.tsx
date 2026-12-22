import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PesaVault — Kenyan Neo-Bank & M-Pesa/Visa Super-App",
  description:
    "Sleek Kenyan neo-banking with instant M-Pesa transfers, Till & Paybill payments, and an interactive Virtual Visa card.",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#090D16] font-sans text-slate-50 selection:bg-[#10B981]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
