"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Home,
  Store,
  type LucideIcon,
} from "lucide-react";

import { ServiceImage } from "@/components/services/service-image";
import { buttonVariants } from "@/components/ui/button";
import { getLatestServices, type Service } from "@/lib/actions/services";
import {
  BRAND_NAME,
  categoryLabel,
  serviceModeLabel,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

function formatMoney(value: number) {
  const amount = Number(value || 0);

  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function getTechnicianName(name: string) {
  const value = name.trim();

  if (!value) {
    return `${BRAND_NAME} টেকনিশিয়ান`;
  }

  // Stored names are sometimes all lowercase, so show them nicely.
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getInitial(name: string) {
  return getTechnicianName(name).charAt(0).toUpperCase();
}

function ServiceModeIcon({
  mode,
  className,
}: {
  mode: string;
  className?: string;
}) {
  const Icon: LucideIcon = mode === "Shop Drop-off" ? Store : Home;
  return <Icon className={className} />;
}

export function FeaturedServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Load the six newest approved services when the section appears.
  useEffect(() => {
    let active = true;

    getLatestServices()
      .then((list) => {
        if (active) {
          setServices(list);
          setHasError(false);
        }
      })
      .catch(() => {
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full border border-primary/15 bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              নির্বাচিত সার্ভিসসমূহ
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              আমাদের টেকনিশিয়ানদের সর্বশেষ সার্ভিস
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {BRAND_NAME}-এর সর্বশেষ অনুমোদিত সার্ভিসগুলো — মাত্র কয়েকটি ট্যাপে
              বুক করে নিন।
            </p>
          </div>

          <Link
            href="/services"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-brand-700"
          >
            সব সার্ভিস দেখুন
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {isLoading ? (
          // Placeholder cards keep the same size while the list loads.
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[380px] animate-pulse rounded-3xl border border-brand-100 bg-card"
              />
            ))}
          </div>
        ) : hasError ? (
          <p className="mt-8 rounded-2xl border border-brand-100 bg-card p-6 text-center text-sm text-muted-foreground">
            এই মুহূর্তে সার্ভিস লোড করা যায়নি। অনুগ্রহ করে পেজটি রিফ্রেশ করুন।
          </p>
        ) : services.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-brand-100 bg-card p-6 text-center text-sm text-muted-foreground">
            এখনো কোনো সার্ভিস নেই। কিছুক্ষণ পরে আবার দেখুন!
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service._id}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-brand-100 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-200/40"
              >
                <div className="relative">
                  <ServiceImage
                    src={service.serviceImage}
                    alt={service.title}
                    className="aspect-[4/3] w-full"
                    imageClassName="transition-transform duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-brand-700 shadow-sm backdrop-blur">
                    {categoryLabel(service.category)}
                  </span>

                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                    <ServiceModeIcon
                      mode={service.serviceMode}
                      className="size-3.5"
                    />
                    {serviceModeLabel(service.serviceMode)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground">
                    {service.title}
                  </h3>

                  <div className="flex items-center gap-2">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">
                      {getInitial(service.technicianName)}
                    </span>
                    <p className="min-w-0 truncate text-xs font-medium text-foreground/80">
                      {getTechnicianName(service.technicianName)}
                    </p>
                    <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
                  </div>

                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-brand-100 pt-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        শুরু হচ্ছে
                      </p>
                      <p className="text-lg font-extrabold leading-tight text-primary">
                        {formatMoney(service.basePrice)}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "group/btn gap-1.5 rounded-xl border-brand-200 bg-brand-50/70 text-brand-700 hover:bg-brand-100 hover:text-brand-800"
                      )}
                    >
                      বিস্তারিত দেখুন
                      <ArrowRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
