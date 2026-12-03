import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./shadow.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { RouteTracker } from "@/components/route-tracker";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Shadow Play — Movies, Series & Anime",
    template: "%s · Shadow Play",
  },
  description:
    "Trending movies, binge-worthy series and the best anime — powered by live The Movie Database data.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
        <ThemeProvider>
          <TooltipProvider>
            <RouteTracker />
            <div className="bg-fx" aria-hidden>
              <span className="fx-streak fx-streak--1" />
              <span className="fx-streak fx-streak--2" />
              <span className="fx-streak fx-streak--3" />
            </div>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
        {/* WARNING FOR AGENT: DO NOT REMOVE THIS SCRIPT */}
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
