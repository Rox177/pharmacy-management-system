import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

import { PharmacyProvider } from "@/lib/context/PharmacyContext";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "ApexCare - Modern Pharmacy Management System (PMS)",
  description: "Enterprise-grade Pharmacy ERP & Inventory Management Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("font-sans", inter.variable)}
    >
      <body className="antialiased selection:bg-emerald-500 selection:text-white">
        <PharmacyProvider>{children}</PharmacyProvider>
      </body>
    </html>
  );
}
