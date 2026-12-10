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
  title: "About Hater Kache",
  description:
    "Hater Kache connects you with verified local technicians for device and home appliance repair — with transparent pricing and payment only after the job is done.",
};

const steps = [
  {
    title: "Book a service",
    text: "Find an approved service, pick a date and send your repair request in a minute.",
    icon: Wrench,
  },
  {
    title: "Get it fixed",
    text: "A verified technician visits your home or you drop the device at the shop.",
    icon: Handshake,
  },
  {
    title: "Pay after service",
    text: "Pay only when the job is done. No upfront charges, no surprises.",
    icon: Wallet,
  },
];

const values = [
  {
    title: "Verified technicians",
    text: "Every technician's ID and skills are checked before they can offer services.",
    icon: BadgeCheck,
  },
  {
    title: "Admin-approved listings",
    text: "Each service is reviewed by our team before it appears on Hater Kache.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent pricing",
    text: "You always see the starting price upfront, so you know what to expect.",
    icon: Wallet,
  },
  {
    title: "Pay after service",
    text: "Money only moves once the repair is complete and you are satisfied.",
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
          About us
        </span>

        <h1 className="mt-5 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
          Repair made simple, honest and{" "}
          <span className="text-primary">close to home</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Hater Kache connects you with verified local technicians for smartphones,
          laptops, ACs and home appliances — with transparent pricing and
          payment only after the job is done.
        </p>
      </section>

      {/* Our story */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="rounded-3xl border border-orange-100 bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            Our story
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              Hater Kache started with a simple idea: getting a device repaired
              should not be stressful. Too many people were overcharged,
              left waiting, or handing their devices to strangers with no way
              to check who they really were.
            </p>
            <p>
              We built a platform where customers can book trusted technicians
              with clear starting prices, technicians can grow their own small
              business, and our admin team reviews every service before it goes
              live. The result is a repair experience that is fast, fair and
              fully transparent.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          How it works
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative rounded-3xl border border-orange-100 bg-card p-6 shadow-sm"
            >
              <span className="absolute right-5 top-4 text-4xl font-extrabold text-orange-100">
                {index + 1}
              </span>
              <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-primary">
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
          Why choose Hater Kache
        </h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-3xl border border-orange-100 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-200/40"
            >
              <span className="flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-primary">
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
        <div className="rounded-3xl bg-gradient-to-br from-primary to-[#FB923C] px-6 py-10 text-center shadow-lg shadow-orange-200/50 sm:px-10">
          <h2 className="text-balance text-2xl font-bold text-primary-foreground sm:text-3xl">
            Need something fixed?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/90 sm:text-base">
            Browse approved services, book a verified technician and pay only
            after the job is done.
          </p>

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/services"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-orange-600 shadow-sm hover:bg-orange-50"
              )}
            >
              Browse services
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl border-white/70 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
              )}
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
