"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CookingPot,
  Droplets,
  Plug,
  Refrigerator,
  WashingMachine,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { getCategories, type Category } from "@/lib/actions/categories";

type CategoryLook = {
  hint: string;
  icon: LucideIcon;
};

// Nicer icons and hints for the default categories. Anything the admin adds
// later simply falls back to a wrench icon and a short generic hint.
const LOOKS: Record<string, CategoryLook> = {
  "air conditioner": { hint: "Cooling & gas issues", icon: Wind },
  refrigerator: { hint: "Not cooling or leaking", icon: Refrigerator },
  "washing machine": { hint: "Spin, drain & noise", icon: WashingMachine },
  "kitchen appliance": { hint: "Oven, microwave & more", icon: CookingPot },
  electrical: { hint: "Wiring, sockets & lights", icon: Plug },
  plumbing: { hint: "Taps, pipes & leaks", icon: Droplets },
};

const FALLBACK_LOOK: CategoryLook = {
  hint: "Verified technicians available",
  icon: Wrench,
};

export function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load the categories from the database when the section appears.
  useEffect(() => {
    let active = true;

    getCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-b border-border bg-card/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Browse by category
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Pick what needs fixing and see admin-approved services from
              verified technicians.
            </p>
          </div>

          <Link
            href="/services"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-orange-700"
          >
            All services
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {isLoading ? (
            // Simple placeholder cards while the list loads.
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-[148px] animate-pulse rounded-3xl border border-orange-100 bg-card"
              />
            ))
          ) : categories.length === 0 ? (
            <p className="col-span-full text-sm text-muted-foreground">
              No categories yet. Please check back soon.
            </p>
          ) : (
            categories.map((category) => {
              const look = LOOKS[category.name.toLowerCase()] ?? FALLBACK_LOOK;
              const Icon = look.icon;

              return (
                <Link
                  key={category._id}
                  href={`/services?category=${encodeURIComponent(category.name)}`}
                  className="group flex flex-col items-center gap-2.5 rounded-3xl border border-orange-100 bg-card p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-200/40"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-50 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-sm font-bold leading-tight text-foreground">
                    {category.name}
                  </span>
                  <span className="text-xs leading-snug text-muted-foreground">
                    {look.hint}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
