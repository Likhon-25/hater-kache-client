"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Laptop,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Wallet,
  Wind,
  Wrench,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
        <div className="absolute -right-24 -top-24 size-[28rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-[24rem] rounded-full bg-accent/70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:24px_24px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:py-24">
        {/* Copy */}
        <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur">
            <BadgeCheck className="size-4" />
            Verified technicians · Pay after service
          </div>

          <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Broken Device? Get It{" "}
            <span className="text-primary">Fixed</span> by Verified Technicians
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0">
            Book trusted local experts for smartphones, laptops, ACs and home
            appliances — with transparent pricing and payment only after the job
            is done.
          </p>

          {/* Service search */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 w-full max-w-xl lg:mx-0"
          >
            <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-xl shadow-primary/5 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 px-2">
                <Search className="size-5 shrink-0 text-primary" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="What needs fixing? e.g. AC servicing"
                  aria-label="Search repair services"
                  className="h-11 border-0 bg-transparent px-0 text-base shadow-none focus-visible:border-transparent focus-visible:ring-0 md:text-base dark:bg-transparent"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="h-11 shrink-0 rounded-xl px-6 text-sm font-semibold"
              >
                Search
              </Button>
            </div>
          </form>

          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 gap-2 rounded-xl border-primary/20 bg-card/70 px-4 hover:bg-accent"
              )}
            >
              Browse all services
              <ArrowRight className="size-4" />
            </Link>
            <span className="text-xs text-muted-foreground">
              Popular: AC · Laptop · TV · Washing Machine
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-foreground/70 lg:justify-start">
            <span className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              Verified pros
            </span>
            <span className="flex items-center gap-2">
              <Wallet className="size-4 text-primary" />
              Pay after service
            </span>
            <span className="flex items-center gap-2">
              <Star className="size-4 fill-primary text-primary" />
              4.9 customer rating
            </span>
          </div>
        </div>

        {/* Illustration */}
        <HeroVisual />
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-full max-w-[520px]"
    >
      <div className="relative aspect-square">
        {/* Backdrop */}
        <div
          aria-hidden
          className="absolute inset-[3%] rounded-full border border-dashed border-primary/20"
        />
        <div
          aria-hidden
          className="absolute inset-[8%] rounded-full bg-gradient-to-br from-accent via-[#FFF0E4] to-card shadow-inner"
        />
        <div
          aria-hidden
          className="absolute inset-[8%] rounded-full border border-white/70"
        />
        <div
          aria-hidden
          className="absolute inset-x-[18%] bottom-[6%] h-6 rounded-full bg-primary/10 blur-xl"
        />

        {/* Phone mockup */}
        <div className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2 -rotate-6">
          <div className="rounded-[2.2rem] border-[6px] border-foreground bg-foreground p-1 shadow-2xl shadow-primary/25">
            <div className="overflow-hidden rounded-[1.7rem] bg-card">
              <div className="flex justify-center pb-1 pt-2">
                <span className="h-1.5 w-12 rounded-full bg-foreground/15" />
              </div>

              <div className="bg-gradient-to-br from-primary to-[#FB923C] px-4 pb-6 pt-4 text-primary-foreground">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/20">
                  <Wrench className="size-5" />
                </span>
                <p className="mt-3 text-sm font-bold">Hater Kache</p>
                <p className="text-[10px] text-primary-foreground/80">
                  Repair, simplified.
                </p>
              </div>

              <div className="space-y-2.5 p-3">
                <div className="rounded-xl border border-border bg-background p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-primary">
                      <Wind className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold text-foreground">
                        AC Servicing
                      </p>
                      <p className="text-[8px] text-muted-foreground">
                        Home visit · Today
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-foreground">
                      $49
                    </span>
                    <span className="rounded-full bg-accent px-1.5 py-0.5 text-[7px] font-semibold text-primary">
                      Verified
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[8px] text-muted-foreground">
                    <span>Progress</span>
                    <span>In progress</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-accent">
                    <div className="h-full w-2/3 rounded-full bg-primary" />
                  </div>
                </div>

                <div className="rounded-lg bg-primary py-2 text-center text-[9px] font-semibold text-primary-foreground">
                  Book Service
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verified technician card */}
        <div className="absolute left-0 top-[10%] flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3 py-2 shadow-lg shadow-primary/10 backdrop-blur sm:-left-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <BadgeCheck className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold text-foreground">
              Verified Technician
            </p>
            <p className="text-[8px] text-muted-foreground">
              ID &amp; skills checked
            </p>
          </div>
        </div>

        {/* Completed job card */}
        <div className="absolute bottom-[8%] right-0 flex items-center gap-2 rounded-2xl border border-border bg-card/95 px-3 py-2 shadow-lg shadow-primary/10 backdrop-blur sm:-right-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
            <CheckCircle2 className="size-4" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold text-foreground">
              Job completed
            </p>
            <p className="text-[8px] text-muted-foreground">
              Paid after service
            </p>
          </div>
        </div>

        {/* Floating category chips */}
        <div className="absolute right-[5%] top-[7%] flex size-12 items-center justify-center rounded-2xl border border-border bg-card shadow-lg shadow-primary/10">
          <Wind className="size-5 text-primary" />
        </div>
        <div className="absolute bottom-[10%] left-[4%] flex size-12 items-center justify-center rounded-2xl border border-border bg-card shadow-lg shadow-primary/10">
          <Smartphone className="size-5 text-primary" />
        </div>
        <div className="absolute right-[1%] top-[47%] flex size-10 items-center justify-center rounded-xl border border-border bg-card shadow-lg shadow-primary/10">
          <Laptop className="size-4 text-primary" />
        </div>
      </div>
    </div>
  );
}
