import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import AuthGate from "@/components/AuthGate";
import { ReduxProvider } from "@/lib/store/provider";
import ReactQueryProvider from "./ReactQueryProvider";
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
  title: "Flowtrium",
  description: "Enterprise workflow automation platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body>
        <ReduxProvider>
          <ReactQueryProvider>
            <AuthGate>{children}</AuthGate>
          </ReactQueryProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
