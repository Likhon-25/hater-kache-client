"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Clock, Mail, MapPin, Wrench } from "lucide-react";

import { BRAND_NAME } from "@/lib/i18n";

const POPULAR_LINKS = [
  { label: "এসি সার্ভিসিং", href: "/services?category=AC" },
  { label: "রেফ্রিজারেটর মেরামত", href: "/services?category=Refrigerator" },
  { label: "ওয়াশিং মেশিন মেরামত", href: "/services?category=Washing%20Machine" },
  { label: "বৈদ্যুতিক কাজ", href: "/services?category=Electrical" },
  { label: "টিভি মেরামত", href: "/services?search=TV" },
];

const COMPANY_LINKS = [
  { label: "হোম", href: "/" },
  { label: "সার্ভিস ব্রাউজ করুন", href: "/services" },
  { label: "আমাদের সম্পর্কে", href: "/about" },
  { label: "আমার ড্যাশবোর্ড", href: "/dashboard" },
];

// Simple brand icons (lucide no longer ships brand logos).
const SOCIALS = [
  {
    label: "Facebook",
    href: "https://facebook.com/haterkache",
    path: "M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com/haterkache",
    path: "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z",
  },
  {
    label: "X",
    href: "https://x.com/haterkache",
    path: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com/@haterkache",
    path: "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z",
  },
];

export function Footer() {
  const pathname = usePathname();

  // Dashboard pages use their own sidebar layout, so no public footer there.
  if (pathname.startsWith("/dashboard")) return null;

  return (
    <footer className="border-t border-white/10 bg-cool-950 text-white/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Wrench className="size-5" />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                {BRAND_NAME}
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
              ফোন, ল্যাপটপ, এসি ও ঘরের যন্ত্রপাতির চাহিদামতো মেরামত —
              যাচাইকৃত টেকনিশিয়ানের মাধ্যমে, কাজ শেষ হলেই কেবল পেমেন্ট।
            </p>


            <Link
              href="/services"
              className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 transition-colors hover:text-brand-300"
            >
              মেরামতের জন্য বুক করুন
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>

            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/50">
                আমাদের অনুসরণ করুন
              </p>
              <div className="mt-3 flex items-center gap-2">
                {SOCIALS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="flex size-9 items-center justify-center rounded-full bg-white/5 text-white/70 ring-1 ring-white/10 transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="size-4"
                      fill="currentColor"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Popular services */}
          <div>
            <h3 className="text-sm font-semibold text-white">জনপ্রিয় সার্ভিস</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {POPULAR_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-brand-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-semibold text-white">কোম্পানি</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-brand-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white">যোগাযোগ</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a
                  href="mailto:support@haterkache.app"
                  className="transition-colors hover:text-brand-300"
                >
                  support@haterkache.app
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>ঢাকা, বাংলাদেশ</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>শনি–বৃহস্পতি · সকাল ৯:০০ – রাত ৯:০০</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {BRAND_NAME}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>যাচাইকৃত টেকনিশিয়ান · সার্ভিসের পরে পেমেন্ট</p>
        </div>
      </div>
    </footer>
  );
}
