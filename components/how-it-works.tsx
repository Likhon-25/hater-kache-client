import {
  ClipboardList,
  Search,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type Step = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const STEPS: Step[] = [
  {
    title: "সার্ভিস খুঁজে নিন",
    description:
      "ক্যাটাগরি ব্রাউজ করুন বা যে ডিভাইসটি মেরামত করতে হবে তা খুঁজুন।",
    icon: Search,
  },
  {
    title: "রিকোয়েস্ট পাঠান",
    description:
      "আপনার সার্ভিসের ধরন ও এলাকা বেছে নিন, তারপর বুকিং রিকোয়েস্ট পাঠান।",
    icon: ClipboardList,
  },
  {
    title: "টেকনিশিয়ান মেরামত করে দেবেন",
    description:
      "একজন যাচাইকৃত টেকনিশিয়ান কাজটি গ্রহণ করেন এবং ঘটনাস্থলেই মেরামত করে দেন।",
    icon: Wrench,
  },
  {
    title: "কাজ শেষে পেমেন্ট করুন",
    description:
      "আগে কাজটি দেখে নিন — ডিভাইসটি ঠিক হওয়ার পরেই আপনি পেমেন্ট করবেন।",
    icon: Wallet,
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-primary/15 bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            সহজ প্রক্রিয়া
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            হাতের কাছে কীভাবে কাজ করে
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            নষ্ট থেকে ঠিক — মাত্র চারটি সহজ ধাপে। কোনো ফোনকল নয়, দাম নিয়ে
            দরকষাকষিও নয়।
          </p>
        </div>

        <div className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Dashed connector behind the cards on large screens */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-[12%] right-[12%] top-11 hidden border-t-2 border-dashed border-primary/20 lg:block"
          />

          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className="group relative rounded-3xl border border-brand-100 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-200/40"
            >
              <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-primary-foreground shadow-sm">
                ধাপ {index + 1}
              </span>

              <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <step.icon className="size-6" />
              </span>

              <h3 className="mt-4 text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
