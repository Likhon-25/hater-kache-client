"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Anek_Bangla } from "next/font/google";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Bengali display font scoped to the hero only, so the rest of the site keeps
// its existing Inter typography.
const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  display: "swap",
});

// Quick links to the default service categories. Labels are Bengali, while
// the query value matches the category names stored in the database.
const popularCategories = [
  { label: "এসি", category: "Air Conditioner" },
  { label: "ফ্রিজ", category: "Refrigerator" },
  { label: "ওয়াশিং মেশিন", category: "Washing Machine" },
  { label: "ইলেকট্রিক কাজ", category: "Electrical" },
  { label: "প্লাম্বিং", category: "Plumbing" },
];

export function Hero() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = query.trim();
    router.push(
      value ? `/services?search=${encodeURIComponent(value)}` : "/services"
    );
  }

  return (
    <section
      className={`${anekBangla.className} relative isolate flex min-h-[620px] items-center overflow-hidden bg-brand-950 text-white sm:min-h-[660px] lg:min-h-[720px]`}
    >
      {/* Background photo: a technician inspecting an outdoor AC unit.
          Photo by Kathleen Austin Kuhn via Pexels (free to use). */}
      <Image
        src="/hero/hero-technician.jpg"
        alt="একজন টেকনিশিয়ান এসি ইউনিট পরীক্ষা করছেন"
        fill
        preload
        unoptimized
        sizes="100vw"
        className="object-cover object-[56%_50%] md:object-[62%_50%]"
      />

      {/* Readability overlays tuned separately for mobile and desktop */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,32,43,0.88)_0%,rgba(3,32,43,0.8)_38%,rgba(3,32,43,0.9)_74%,rgba(3,32,43,0.97)_100%)] lg:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-[linear-gradient(90deg,#03202b_0%,rgba(3,32,43,0.95)_24%,rgba(3,32,43,0.84)_44%,rgba(3,32,43,0.46)_68%,rgba(3,32,43,0.12)_100%)] lg:block"
      />

      {/* Soft brand glow + subtle dot texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(38,132,164,0.34),transparent_56%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.16)_1px,transparent_0)] [background-size:24px_24px] opacity-35 [mask-image:linear-gradient(100deg,black,transparent_58%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8 lg:pb-32 lg:pt-20">
        <div className="mx-auto max-w-[660px] text-center lg:mx-0 lg:text-left">
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-3.5 text-[13px] font-medium text-white shadow-lg shadow-brand-950/25 backdrop-blur-md sm:pr-4 sm:text-sm">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-300 text-brand-950">
              <ShieldCheck className="size-4" />
            </span>
            <span>যাচাইকৃত টেকনিশিয়ান</span>
            <span aria-hidden className="size-1 rounded-full bg-brand-300" />
            <span>কাজ শেষে পেমেন্ট</span>
          </span>

          <h1 className="mt-6 text-[2.3rem] font-extrabold leading-[1.2] text-white sm:text-5xl sm:leading-[1.16] lg:text-[3.5rem] lg:leading-[1.14] xl:text-[3.85rem]">
            <span className="block">নষ্ট হয়েছে কিছু?</span>
            <span className="mt-1 block">
              ঠিক করে দেবে{" "}
              <span className="relative inline-block text-brand-200">
                হাতের কাছে
                <svg
                  aria-hidden
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  fill="none"
                  className="absolute -bottom-1 left-0 h-2.5 w-full text-brand-300 sm:-bottom-2 sm:h-3.5"
                >
                  <path
                    d="M4 8.5C48 4 118 2.5 196 5.8"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[560px] text-pretty text-base font-medium leading-[1.8] text-white/80 sm:text-lg lg:mx-0">
            এসি, ফ্রিজ, ওয়াশিং মেশিন বা ল্যাপটপ — যেকোনো সমস্যায় যাচাইকৃত
            টেকনিশিয়ান ডেকে নিন। কাজ শেষ হলে তবেই পেমেন্ট।
          </p>

          {/* Service search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mx-auto mt-7 w-full max-w-[600px] sm:mt-8 lg:mx-0"
          >
            <div className="flex flex-col gap-2 rounded-[1.6rem] border border-white/60 bg-white/95 p-2 shadow-[0_24px_60px_-18px_rgba(3,32,43,0.8)] backdrop-blur-md transition-[border-color,box-shadow] focus-within:border-brand-200 focus-within:ring-4 focus-within:ring-brand-300/30 sm:flex-row sm:items-center sm:rounded-full">
              <div className="flex flex-1 items-center gap-2.5 pl-3 pr-1">
                <Search className="size-5 shrink-0 text-brand-700" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="কী মেরামত করতে চান?"
                  aria-label="সার্ভিস খুঁজুন"
                  className="h-12 border-0 bg-transparent px-0 text-base font-medium text-cool-800 shadow-none placeholder:text-cool-500 focus-visible:border-transparent focus-visible:ring-0 md:text-base dark:bg-transparent"
                />
              </div>
              <Button
                type="submit"
                className="h-12 shrink-0 gap-2 rounded-2xl bg-primary px-7 text-base font-bold text-primary-foreground shadow-lg shadow-brand-900/20 hover:bg-brand-800 sm:rounded-full"
              >
                খুঁজুন
                <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
              </Button>
            </div>
          </form>

          {/* Popular categories */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            <span className="mr-0.5 text-sm font-medium text-white/70">
              জনপ্রিয়:
            </span>
            {popularCategories.map((item) => (
              <Link
                key={item.category}
                href={`/services?category=${encodeURIComponent(item.category)}`}
                className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[13px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:border-brand-200/70 hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 sm:text-sm"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-5 flex justify-center lg:justify-start">
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-brand-300/80 decoration-2 underline-offset-[6px] transition-colors hover:text-brand-100 hover:decoration-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 focus-visible:ring-offset-4 focus-visible:ring-offset-brand-950"
            >
              অথবা সব সার্ভিস দেখুন
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Soft wave separating the hero from the light page below */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
      >
        <svg
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="block h-9 w-full text-background sm:h-12 lg:h-14"
        >
          <path
            fill="currentColor"
            d="M0 40c240 26 480 28 720 8 240-20 480-30 720-4v26H0Z"
          />
        </svg>
      </div>
    </section>
  );
}
