import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { SiteBackdrop } from "@/components/site/SiteBackdrop";
import { PageviewTracker } from "@/components/site/PageviewTracker";
import { Toaster } from "sonner";
import { SiteChrome } from "@/components/site/SiteChrome";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Portfolio",
  description: "Selected projects, skills, experience, and testimonials.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <SiteBackdrop />
          <SiteChrome header={<Navbar />} footer={<Footer />} tracker={<PageviewTracker />}>
            {children}
          </SiteChrome>
          <Toaster position="bottom-right" toastOptions={{ classNames: { toast: "!border-border !bg-surface !text-text", title: "!text-text", description: "!text-muted" } }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
