import type { Metadata, Viewport } from "next";
import { Anybody, Onest } from "next/font/google";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const anybody = Anybody({ variable: "--font-anybody", subsets: ["latin"], axes: ["wdth"] });
const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Stride: stay in the loop", template: "%s | Stride" },
  description:
    "Track your activity, get suggestions that fit how you have been moving, and keep going with streaks, badges and challenges.",
};

export const viewport: Viewport = { themeColor: "#fff9ee" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anybody.variable} ${onest.variable} antialiased`}>
      <body>
        <SmoothScroll />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
