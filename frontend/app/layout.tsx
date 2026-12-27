import type { Metadata } from "next";
import { Gelasio, Lato, Spline_Sans_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";
import "./globals.css";

const lato = Lato({ variable: "--font-lato", weight: ["400", "700"], subsets: ["latin", "latin-ext"] });
const gelasio = Gelasio({ variable: "--font-gelasio", subsets: ["latin", "latin-ext"] });
const splineMono = Spline_Sans_Mono({ variable: "--font-spline-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TryIt - Multi-Tenant Virtual Try-On Platform",
  description: "AI-powered virtual try-on platform for retailers and brands.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lato.variable} ${gelasio.variable} ${splineMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CurrencyProvider>{children}</CurrencyProvider>
        <Toaster />
      </body>
    </html>
  );
}
