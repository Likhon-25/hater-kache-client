"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    <section className="relative isolate overflow-hidden">
      {/* Soft background decoration */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-32 size-[36rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-40 -left-28 size-[26rem] rounded-full bg-amber-200/60 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:24px_24px] opacity-45 [mask-image:radial-gradient(ellipse_at_center,black,transparent_74%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
        {/* Copy */}
        <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-card/85 py-1 pl-1 pr-3.5 text-xs font-semibold text-foreground/80 shadow-sm shadow-orange-900/5 backdrop-blur">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ShieldCheck className="size-3.5" />
            </span>
            Verified pros · Pay after service
          </span>

          <h1 className="mt-6 text-balance text-[2.25rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.4rem] xl:text-6xl">
            Broken things?{" "}
            <span className="relative inline-block whitespace-nowrap text-primary">
              Consider it fixed.
              <svg
                aria-hidden
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                fill="none"
                className="absolute -bottom-1.5 left-0 h-2.5 w-full text-primary/60 sm:-bottom-2.5 sm:h-3.5"
              >
                <path
                  d="M4 8.5C48 4 118 2.5 196 5.8"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Book verified local technicians for AC, appliances, laptops and
            phones — and pay only when the job is done.
          </p>

          {/* Service search */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="mx-auto mt-8 w-full max-w-xl lg:mx-0"
          >
            <div className="flex flex-col gap-2 rounded-[1.6rem] border border-orange-100 bg-card p-2 shadow-xl shadow-orange-900/10 transition-[border-color,box-shadow] focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 sm:flex-row sm:items-center sm:rounded-full">
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="size-5 shrink-0 text-primary" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="What needs fixing?"
                  aria-label="Search repair services"
                  className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-base dark:bg-transparent"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-12 shrink-0 gap-2 rounded-2xl px-7 text-sm font-semibold shadow-md shadow-primary/25 sm:rounded-full"
              >
                Search
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>

          <div className="mt-5 flex justify-center lg:justify-start">
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/70 transition-colors hover:text-primary"
            >
              Or browse all services
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Photo collage */}
        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="relative aspect-square">
        {/* Warm backdrop block behind the main photo */}
        <div
          aria-hidden
          className="absolute right-0 top-[7%] h-[76%] w-[80%] rotate-3 rounded-[2.75rem] bg-gradient-to-br from-primary via-orange-400 to-amber-300 shadow-xl shadow-orange-300/50"
        />

        {/* Dotted ring */}
        <div
          aria-hidden
          className="absolute -left-2 top-0 size-28 rounded-full border-2 border-dashed border-primary/30 sm:-left-3 sm:size-36"
        />

        {/* Sparkles */}
        <Sparkle className="absolute -top-2 right-[3%] size-8 animate-[hero-float_5s_ease-in-out_infinite] text-primary motion-reduce:animate-none sm:size-10" />
        <Sparkle className="absolute bottom-[4%] right-[1%] size-5 animate-[hero-float_6s_ease-in-out_1s_infinite] text-amber-400 motion-reduce:animate-none" />

        {/* Main photo */}
        <div className="absolute right-0 top-[4%] aspect-[5/4] w-[85%] overflow-hidden rounded-[2rem] border-[6px] border-white bg-card shadow-2xl shadow-orange-900/25 ring-1 ring-black/5">
          <Image
            src="/auth/repair-technician-laundry.jpg"
            alt="A verified technician repairing a washing machine during a home visit"
            fill
            preload
            unoptimized
            sizes="(min-width: 1024px) 460px, (min-width: 640px) 520px, 88vw"
            className="object-cover object-[42%_50%]"
          />
          {/* Light warm wash so the photo sits nicely in the palette */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-tr from-orange-500/15 via-transparent to-white/10"
          />
        </div>

        {/* Secondary photo (public-domain U.S. Air Force HVAC photo via Wikimedia Commons) */}
        <div className="absolute bottom-[1%] left-0 aspect-square w-[43%] -rotate-3 overflow-hidden rounded-[1.8rem] border-[6px] border-white bg-card shadow-2xl shadow-orange-900/20 ring-1 ring-black/5">
          <Image
            src="/hero/ac-service.jpg"
            alt="A technician checking AC pressure with service gauges"
            fill
            loading="eager"
            unoptimized
            sizes="(min-width: 1024px) 230px, 45vw"
            className="object-cover object-[62%_42%]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-orange-950/35 via-transparent to-transparent"
          />
        </div>

        {/* Rotating trust stamp */}
        <div className="absolute left-[4%] top-[8%] z-10 flex size-24 animate-[hero-float_7s_ease-in-out_infinite] items-center justify-center rounded-full border border-orange-100 bg-card shadow-xl shadow-orange-900/15 motion-reduce:animate-none sm:left-[6%] sm:top-[9%] sm:size-28">
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            className="absolute inset-0 size-full animate-[hero-spin_24s_linear_infinite] text-foreground/70 motion-reduce:animate-none"
          >
            <defs>
              <path
                id="hero-stamp-path"
                d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
              />
            </defs>
            <text fontSize="7.2" fontWeight="700" letterSpacing="1.35" fill="currentColor">
              <textPath href="#hero-stamp-path" startOffset="0">
                VERIFIED PROS • PAY AFTER SERVICE •
              </textPath>
            </text>
          </svg>
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/30 sm:size-12">
            <Wrench className="size-5" />
          </span>
        </div>
      </div>
    </div>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}
