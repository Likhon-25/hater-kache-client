import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";
import { anekBangla } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "হাতের কাছে — বিশ্বস্ত লোকাল সার্ভিস মার্কেটপ্লেস",
  description:
    "ঘরের যন্ত্রপাতি ও ডিভাইস মেরামতের জন্য যাচাইকৃত টেকনিশিয়ান খুঁজে নিন, কাজ শেষ হলে তবেই পেমেন্ট করুন।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${anekBangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 h-16 w-full border-b border-border bg-background/95" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
