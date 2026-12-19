import type { Metadata } from "next";
import { Geist, Geist_Mono, Bitter, Share_Tech_Mono } from "next/font/google";
import "@/styles/globals.css";
import { Providers } from "./providers";
import NetworkStatus from "@/components/ui/NetworkStatus";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bitter = Bitter({
  variable: "--font-bitter",
  subsets: ["latin"],
});

const shareTechMono = Share_Tech_Mono({
  weight: "400",
  variable: "--font-share-tech-mono",
  subsets: ["latin"],
});

const boxiconsHref = `${
  process.env.NODE_ENV === "production" ? "/portfolio" : ""
}/vendor/boxicons/css/boxicons.min.css`;

export const metadata: Metadata = {
  title: "Code Monarch | Portfolio",
  description: "Cybersecurity Engineer, Front-end & Back-end Developer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href={boxiconsHref} rel="stylesheet" />
        <noscript>
          <style>{`[data-boot-loader]{display:none!important}`}</style>
        </noscript>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${bitter.variable} ${shareTechMono.variable} antialiased`}
      >
        <Providers>
          {children}
          <NetworkStatus />
        </Providers>
      </body>
    </html>
  );
}
