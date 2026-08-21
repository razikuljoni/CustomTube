import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://customtube-ten.vercel.app"),
  title: "CustomTube - YouTube with Superpowers",
  description:
    "A YouTube web client with extension-like UI customization, themes, topic filters, and decluttered feeds.",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "CustomTube - YouTube with Superpowers",
    description:
      "A YouTube web client with extension-like UI customization, themes, topic filters, and decluttered feeds.",
    url: "https://customtube-ten.vercel.app",
    siteName: "CustomTube",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CustomTube - YouTube with Superpowers",
    description:
      "A YouTube web client with extension-like UI customization, themes, topic filters, and decluttered feeds.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
