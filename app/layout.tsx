import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Silkscreen } from "next/font/google";
import { PlayerPreviewProvider } from "@/components/hud";
import { SITE_BRAND } from "@/data/brand";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-ui-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-ui-mono",
  subsets: ["latin"],
  display: "swap",
});

const silkscreen = Silkscreen({
  variable: "--font-ui-pixel",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: SITE_BRAND.name,
  description: SITE_BRAND.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text font-sans selection:bg-primary/25 selection:text-text">
        <PlayerPreviewProvider>{children}</PlayerPreviewProvider>
      </body>
    </html>
  );
}
