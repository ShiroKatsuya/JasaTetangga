import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import NotificationListener from "@/components/NotificationListener";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "JasaTetangga",
  description: "Marketplace jasa super-lokal",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 pb-20`}>
        <NotificationListener />
        <main className="min-h-screen max-w-md mx-auto bg-white shadow-xl overflow-hidden relative">
          {children}
        </main>
        <div className="max-w-md mx-auto fixed bottom-0 left-0 right-0 z-50">
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
