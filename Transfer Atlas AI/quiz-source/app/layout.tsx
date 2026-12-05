import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CUNY Major Quiz",
  description: "Discover which CUNY major is the best fit for you using adaptive Bayesian inference",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Archivo (headline) and Figtree (body) for the illustrated hero */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,800&family=Figtree:wght@400..700&display=swap"
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
