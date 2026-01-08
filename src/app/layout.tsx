import type { Metadata } from "next";
import { Merriweather, Inter } from "next/font/google";
import { Header } from "@/components/header";
import { Toaster } from "sonner";
import { ConfirmDialogProvider } from "@/components/providers/dialog-provider";
import { FooterBranding } from "@/components/ui/footer-branding";
import "./globals.css";

const serif = Merriweather({
  variable: "--font-serif",
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "College Lead Management System",
  description: "Secure lead management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${serif.variable} ${sans.variable} antialiased bg-background text-foreground flex flex-col min-h-screen`}
      >
        <ConfirmDialogProvider>
          <Header />
          <main className="flex-1 w-full">
            {children}
          </main>
          <FooterBranding />
          <Toaster position="top-center" richColors />
        </ConfirmDialogProvider>
      </body>
    </html>
  );
}
