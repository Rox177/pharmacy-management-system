import type { Metadata } from 'next';
import './globals.css';
import { PharmacyProvider } from '@/lib/context/PharmacyContext';

export const metadata: Metadata = {
  title: 'ApexCare - Modern Pharmacy Management System (PMS)',
  description: 'Enterprise-grade Pharmacy ERP & Inventory Management Application',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased selection:bg-emerald-500 selection:text-white">
        <PharmacyProvider>{children}</PharmacyProvider>
      </body>
    </html>
  );
}
