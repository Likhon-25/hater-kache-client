import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Handshake,
  ShieldCheck,
  Wallet,
  Wrench,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "হাতের কাছে সম্পর্কে",
  description:
    "হাতের কাছে আপনাকে ডিভাইস ও ঘরের যন্ত্রপাতি মেরামতের জন্য যাচাইকৃত স্থানীয় টেকনিশিয়ানদের সাথে যুক্ত করে — স্বচ্ছ মূল্য এবং কাজ শেষ হওয়ার পরেই পেমেন্টের সুবিধাসহ।",
};

const steps = [
  {
    title: "সার্ভিস বুক করুন",
    text: "অনুমোদিত একটি সার্ভিস খুঁজে নিন, তারিখ বেছে নিন এবং এক মিনিটেই আপনার রিপেয়ার রিকোয়েস্ট পাঠান।",
    icon: Wrench,
  },
  {
    title: "মেরামত করিয়ে নিন",
    text: "একজন যাচাইকৃত টেকনিশিয়ান আপনার বাসায় আসবেন অথবা আপনি দোকানে ডিভাইসটি জমা দেবেন।",
    icon: Handshake,
  },
  {
    title: "সার্ভিসের পরে পেমেন্ট",
    text: "কাজ শেষ হলেই পেমেন্ট করুন। কোনো অগ্রিম চার্জ নেই, কোনো অপ্রত্যাশিত খরচ নেই।",
    icon: Wallet,
  },
];

const values = [
  {
    title: "যাচাইকৃত টেকনিশিয়ান",
    text: "সার্ভিস দেওয়ার আগে প্রতিটি টেকনিশিয়ানের আইডি ও দক্ষতা যাচাই করা হয়।",
    icon: BadgeCheck,
  },
  {
    title: "অ্যাডমিন-অনুমোদিত তালিকা",
    text: "হাতের কাছে-এ প্রকাশের আগে প্রতিটি সার্ভিস আমাদের টিম পর্যালোচনা করে।",
    icon: ShieldCheck,
  },
  {
    title: "স্বচ্ছ মূল্য",
    text: "শুরুর মূল্য সবসময় আগে থেকেই দেখতে পাবেন, তাই কী আশা করবেন তা জানা থাকে।",
    icon: Wallet,
  },
  {
    title: "সার্ভিসের পরে পেমেন্ট",
    text: "মেরামত সম্পন্ন হয়ে আপনি সন্তুষ্ট হওয়ার পরেই টাকা পরিশোধ হয়।",
    icon: Handshake,
  },
];

export default function AboutPage() {
  return (
    <div className="relative isolate overflow-hidden">
      {/* Soft background decoration */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-accent/70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] opacity-40 [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
      </div>

      {/* Header */}
      <section className="mx-auto max-w-3xl px-4 pb-4 pt-12 text-center sm:px-6 sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur">
          <BadgeCheck className="size-4" />
          আমাদের সম্পর্কে
        </span>

        <h1 className="mt-5 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
          মেরামত এখন সহজ, সৎ এবং{" "}
          <span className="text-primary">আপনার কাছাকাছি</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          হাতের কাছে আপনাকে স্মার্টফোন, ল্যাপটপ, এসি ও ঘরের যন্ত্রপাতি মেরামতের
          জন্য যাচাইকৃত স্থানীয় টেকনিশিয়ানদের সাথে যুক্ত করে — স্বচ্ছ মূল্য এবং
          কাজ শেষ হওয়ার পরেই পেমেন্টের সুবিধাসহ।
        </p>
      </section>

      {/* Our story */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="rounded-3xl border border-brand-100 bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            আমাদের গল্প
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              হাতের কাছে-এর শুরু হয়েছিল একটি সহজ ভাবনা থেকে: একটি ডিভাইস
              মেরামত করানো কোনো চাপের বিষয় হওয়া উচিত নয়। অনেকেই বেশি টাকা
              গুনেছেন, অপেক্ষায় পড়ে থেকেছেন, অথবা অপরিচিত মানুষের হাতে ডিভাইস
              দিয়েছেন — তারা আসলে কে তা যাচাই করার কোনো উপায় ছাড়াই।
            </p>
            <p>
              আমরা এমন একটি প্ল্যাটফর্ম তৈরি করেছি যেখানে গ্রাহকরা স্পষ্ট শুরুর
              মূল্যসহ বিশ্বস্ত টেকনিশিয়ান বুক করতে পারেন, টেকনিশিয়ানরা নিজেদের
              ছোট ব্যবসা গড়ে তুলতে পারেন, এবং আমাদের অ্যাডমিন টিম প্রতিটি
              সার্ভিস প্রকাশের আগে পর্যালোচনা করে। ফলে মেরামতের অভিজ্ঞতা হয়ে
              ওঠে দ্রুত, ন্যায্য ও সম্পূর্ণ স্বচ্ছ।
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          এটি কীভাবে কাজ করে
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-3xl border border-brand-100 bg-card p-6 shadow-sm"
            >
              <span className="absolute right-5 top-4 text-4xl font-extrabold text-brand-100">
                {index + 1}
              </span>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-primary">
                <step.icon className="size-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          কেন হাতের কাছে
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-3xl border border-brand-100 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-200/40"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-primary">
                <value.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">
                {value.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {value.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-primary to-brand-600 px-6 py-10 text-center shadow-lg shadow-brand-200/50 sm:px-10">
          <h2 className="text-balance text-2xl font-bold text-primary-foreground sm:text-3xl">
            কিছু মেরামত করাতে হবে?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
            অনুমোদিত সার্ভিসগুলো দেখুন, একজন যাচাইকৃত টেকনিশিয়ান বুক করুন এবং
            কাজ শেষ হওয়ার পরেই পেমেন্ট করুন।
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-brand-600 shadow-sm hover:bg-brand-50"
              )}
            >
              সার্ভিসসমূহ দেখুন
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl border-white/70 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
              )}
            >
              অ্যাকাউন্ট তৈরি করুন
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
