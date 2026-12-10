import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Star, Wrench } from "lucide-react";

const trustPoints = [
  "Verified technicians",
  "Transparent, upfront pricing",
  "Pay after completion",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-32 -top-32 size-[30rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 size-[26rem] rounded-full bg-accent/70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:24px_24px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2 lg:gap-0 lg:px-8 lg:py-12">
        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden rounded-[2rem] bg-neutral-950 p-10 text-white ring-1 ring-inset ring-white/10 lg:flex lg:flex-col">
          <Image
            src="/auth/repair-technician-laundry.jpg"
            alt="Professional technician repairing a home appliance"
            fill
            preload
            unoptimized
            quality={85}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[45%_center]"
          />

          {/* Dark overlay for readable text */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/45 to-black/85"
          />
          {/* Warm orange tint to match the Hater Kache theme */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-tr from-[#7c2d12]/55 via-transparent to-primary/15"
          />

          <Link
            href="/"
            className="relative flex w-fit items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <span className="flex size-10 items-center justify-center rounded-xl border border-white/20 bg-white/15 shadow-lg backdrop-blur">
              <Wrench className="size-5" />
            </span>
            <span className="text-xl font-bold tracking-tight drop-shadow">
              Hater Kache
            </span>
          </Link>

          <div className="relative mt-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3 py-1 text-xs font-medium text-white/90 shadow-sm backdrop-blur">
              <ShieldCheck className="size-3.5 text-[#FDBA74]" />
              Trusted repair marketplace
            </span>
            <h2 className="mt-5 max-w-sm text-3xl font-bold leading-tight tracking-tight drop-shadow-lg xl:text-4xl">
              Repairs you can trust, from{" "}
              <span className="text-[#FDBA74]">verified pros.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85 drop-shadow xl:text-base">
              Book skilled technicians for your devices and home appliances.
              Track every step and pay only after the job is done.
            </p>

            <ul className="mt-8 space-y-3 text-sm drop-shadow">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-center gap-2.5">
                  <span className="flex size-5 items-center justify-center rounded-full border border-white/20 bg-black/25 backdrop-blur">
                    <CheckCircle2 className="size-3.5 text-[#FDBA74]" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-auto pt-12">
            <div className="rounded-2xl border border-white/20 bg-black/35 p-5 shadow-2xl backdrop-blur-md">
              <div className="flex gap-0.5 text-amber-300">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/90">
                “Hater Kache made getting my AC repaired effortless. The technician
                was on time and the price was clear from the start.”
              </p>
              <p className="mt-3 text-xs font-medium text-white/70">
                Ayesha R. · Dhaka
              </p>
            </div>
          </div>
        </aside>

        {/* Form panel */}
        <div className="flex items-center justify-center lg:pl-12 xl:pl-20">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </section>
  );
}
