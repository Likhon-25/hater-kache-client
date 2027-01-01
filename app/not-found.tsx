import Link from "next/link";
import { SearchX } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-accent/70 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <span className="flex size-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-500 shadow-sm">
          <SearchX className="size-8" />
        </span>

        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-primary">
          404 — খুঁজে পাওয়া যায়নি
        </p>

        <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          পেজটি খুঁজে পাওয়া যায়নি
        </h1>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          আপনি যে সার্ভিসটি খুঁজছেন সেটি সরিয়ে ফেলা হয়েছে, অ্যাডমিনের অনুমোদনের
          অপেক্ষায় আছে, বা এখনো পাওয়া যাচ্ছে না।
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/services"
            className={cn(buttonVariants(), "h-11 rounded-xl px-5")}
          >
            সার্ভিসসমূহ দেখুন
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-11 rounded-xl border-brand-200 bg-card px-5 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
            )}
          >
            হোমে ফিরুন
          </Link>
        </div>
      </div>
    </div>
  );
}
