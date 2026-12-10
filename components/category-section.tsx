"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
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

// Card background: our tool pattern image with a soft white wash on top so
// the text stays easy to read.
const CARD_BACKGROUND = {
  backgroundImage:
    "linear-gradient(rgba(255, 255, 255, 0.86), rgba(255, 255, 255, 0.92)), url(/category-card-bg.svg)",
  backgroundSize: "cover",
  backgroundPosition: "center",
};

const CARD_WIDTH =
  "w-[158px] shrink-0 snap-start sm:w-[180px] lg:w-[186px]";

export function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Show/hide the side buttons depending on where the row is scrolled.
  const updateButtons = () => {
    const el = trackRef.current;
    if (!el) return;

    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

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

  // Recalculate the buttons whenever the list or the window changes.
  useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);

    return () => window.removeEventListener("resize", updateButtons);
  }, [categories, isLoading]);

  const scrollTrack = (direction: number) => {
    const el = trackRef.current;
    if (!el) return;

    el.scrollBy({
      left: direction * Math.round(el.clientWidth * 0.85),
      behavior: "smooth",
    });
  };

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

        {/* Single row of categories with side arrows for the rest. */}
        <div className="relative mt-8">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            disabled={!canPrev}
            aria-label="Previous categories"
            className="absolute -left-3 top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-orange-100 bg-card text-foreground shadow-md transition-all hover:border-orange-200 hover:text-primary disabled:pointer-events-none disabled:opacity-30 sm:flex"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div
            ref={trackRef}
            onScroll={updateButtons}
            className="flex snap-x gap-4 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {isLoading ? (
              // Simple placeholder cards while the list loads.
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className={`h-[148px] animate-pulse rounded-3xl border border-orange-100 bg-card ${CARD_WIDTH}`}
                />
              ))
            ) : categories.length === 0 ? (
              <p className="w-full text-sm text-muted-foreground">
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
                    style={CARD_BACKGROUND}
                    className={`group flex min-h-[148px] flex-col items-center justify-center gap-2.5 rounded-3xl border border-orange-100 p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-200/40 ${CARD_WIDTH}`}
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

          <button
            type="button"
            onClick={() => scrollTrack(1)}
            disabled={!canNext}
            aria-label="Next categories"
            className="absolute -right-3 top-1/2 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-orange-100 bg-card text-foreground shadow-md transition-all hover:border-orange-200 hover:text-primary disabled:pointer-events-none disabled:opacity-30 sm:flex"
          >
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
