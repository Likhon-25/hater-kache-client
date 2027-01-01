"use client";

import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  Home,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  Store,
  TriangleAlert,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ServiceImage } from "@/components/services/service-image";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/actions/categories";
import { getPublicServices, type Service } from "@/lib/actions/services";
import {
  BRAND_NAME,
  SERVICE_MODES,
  categoryLabel,
  serviceModeLabel,
  translateMessage,
} from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "নতুন আগে" },
  { value: "price-asc", label: "মূল্য: কম থেকে বেশি" },
  { value: "price-desc", label: "মূল্য: বেশি থেকে কম" },
];

function normalizeCategory(value: string) {
  if (value.trim().toLowerCase() === "ac") {
    return "Air Conditioner";
  }
  return value.trim();
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesPageFallback />}>
      <ServicesContent />
    </Suspense>
  );
}

function ServicesContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const searchParam = searchParams.get("search") ?? "";
  const rawCategoryParam = searchParams.get("category") ?? "";
  const categorySelectValue = normalizeCategory(rawCategoryParam);
  const serviceModeParam = searchParams.get("serviceMode") ?? "";
  const sortParam = searchParams.get("sort") || "newest";

  const [searchInput, setSearchInput] = useState(searchParam);
  const debounceTimerRef = useRef<number | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  function updateQuery(next: {
    search?: string;
    category?: string;
    serviceMode?: string;
    sort?: string;
  }) {
    const params = new URLSearchParams();

    const nextSearch = (
      next.search !== undefined ? next.search : searchParam
    ).trim();
    const nextCategory = (
      next.category !== undefined ? next.category : rawCategoryParam
    ).trim();
    const nextMode = (
      next.serviceMode !== undefined ? next.serviceMode : serviceModeParam
    ).trim();
    const nextSort = (next.sort !== undefined ? next.sort : sortParam).trim();

    if (nextSearch) params.set("search", nextSearch);
    if (nextCategory) params.set("category", nextCategory);
    if (nextMode) params.set("serviceMode", nextMode);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      updateQuery({ search: value });
    }, 300);
  }

  // Cleanup pending search debounce timer on unmount.
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Load the category names for the filter dropdown.
  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((list) => {
        if (!cancelled) setCategories(list.map((item) => item.name));
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch filtered & sorted services from MongoDB whenever URL query changes.
  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      await Promise.resolve();
      if (cancelled) return;
      setIsLoading(true);

      try {
        const data = await getPublicServices({
          search: searchParam,
          category: rawCategoryParam,
          serviceMode: serviceModeParam,
          sort: sortParam,
        });

        if (!cancelled) {
          setServices(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            translateMessage(
              loadError instanceof Error ? loadError.message : undefined,
              "সার্ভিস লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
            )
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [searchParam, rawCategoryParam, serviceModeParam, sortParam, reloadKey]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    updateQuery({ search: searchInput });
  }

  function handleClearFilters() {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  }

  function handleRetry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }

  const hasActiveFilters = Boolean(
    searchParam.trim() ||
      rawCategoryParam.trim() ||
      serviceModeParam.trim() ||
      sortParam !== "newest"
  );
  const showCount = !isLoading && !error;

  return (
    <div>
      {/* Page header + search/filter/sort bar */}
      <section className="relative isolate overflow-hidden border-b border-border">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-accent/70 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] opacity-40 [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-12 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            মেরামত সার্ভিসসমূহ
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            এখানকার প্রতিটি সার্ভিসই আমাদের টিম পর্যালোচনা করেছে। ডিভাইস,
            ভিজিটের ধরন বা মূল্য অনুযায়ী ফিল্টার করুন।
          </p>

          {/* Unified filter & sort toolbar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 rounded-2xl border border-border bg-card p-2 shadow-sm"
          >
            <div className="grid gap-2 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(event) => handleSearchChange(event.target.value)}
                  placeholder="শিরোনাম বা ক্যাটাগরি দিয়ে খুঁজুন"
                  aria-label="শিরোনাম বা ক্যাটাগরি দিয়ে খুঁজুন"
                  className="h-11 rounded-xl border-border bg-background/40 pl-10 pr-9 text-sm shadow-none focus-visible:border-primary"
                />
                {searchInput ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (debounceTimerRef.current) {
                        window.clearTimeout(debounceTimerRef.current);
                      }
                      setSearchInput("");
                      updateQuery({ search: "" });
                    }}
                    aria-label="সার্চ মুছুন"
                    className="absolute right-2.5 flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                ) : null}
              </div>

              <Select
                aria-label="ক্যাটাগরি দিয়ে ফিল্টার করুন"
                value={categorySelectValue}
                onChange={(event) =>
                  updateQuery({ category: event.target.value })
                }
                className="border-border bg-background/40 focus-visible:border-primary"
              >
                <option value="">সব ক্যাটাগরি</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {categoryLabel(category)}
                  </option>
                ))}
              </Select>

              <Select
                aria-label="সার্ভিসের ধরন দিয়ে ফিল্টার করুন"
                value={serviceModeParam}
                onChange={(event) =>
                  updateQuery({ serviceMode: event.target.value })
                }
                className="border-border bg-background/40 focus-visible:border-primary"
              >
                <option value="">বাসায় ভিজিট বা দোকানে জমা</option>
                {SERVICE_MODES.map((mode) => (
                  <option key={mode.value} value={mode.value}>
                    {mode.label}
                  </option>
                ))}
              </Select>

              <Select
                aria-label="সার্ভিস সাজান"
                value={sortParam}
                onChange={(event) => updateQuery({ sort: event.target.value })}
                className="border-border bg-background/40 focus-visible:border-primary"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </form>
        </div>
      </section>

      {/* Service grid */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {showCount ? (
              <Badge
                variant="outline"
                className="w-fit rounded-full border-border bg-card px-3 py-1 text-xs font-semibold text-primary"
              >
                {services.length}টি সার্ভিস পাওয়া গেছে
              </Badge>
            ) : null}

            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-8 gap-1.5 rounded-xl text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <RotateCcw className="size-3.5" />
                ফিল্টার মুছুন
              </Button>
            ) : null}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isLoading}
            className="rounded-xl border-border bg-card text-foreground hover:bg-accent"
          >
            <RefreshCw
              className={cn("size-3.5 text-primary", isLoading && "animate-spin")}
            />
            রিফ্রেশ
          </Button>
        </div>

        {isLoading ? (
          <ServicesSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : services.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            onClear={handleClearFilters}
            onRefresh={handleRetry}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ServicesPageFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-10 w-60" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <Skeleton className="mt-6 h-14 w-full rounded-2xl" />
      <div className="mt-8">
        <ServicesSkeleton />
      </div>
    </div>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-brand-100 bg-card shadow-sm ring-0 transition-all duration-300",
        "[--card-spacing:0px] hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-200/40"
      )}
    >
      <div className="relative">
        <ServiceImage
          src={service.serviceImage}
          alt={service.title}
          className="aspect-[4/3] w-full"
          imageClassName="transition-transform duration-500 group-hover:scale-105"
        />

        <Badge className="absolute left-3 top-3 border-white/70 bg-white/90 text-brand-700 shadow-sm backdrop-blur hover:bg-white/90">
          {categoryLabel(service.category)}
        </Badge>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          <ServiceModeIcon mode={service.serviceMode} className="size-3.5" />
          {serviceModeLabel(service.serviceMode)}
        </span>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent"
        />
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-5">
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

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="line-clamp-1">{service.serviceArea}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0 text-primary" />
            {service.estimatedDuration}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-brand-100 pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              শুরু হচ্ছে
            </p>
            <p className="text-lg font-extrabold leading-tight text-primary">
              ${service.basePrice}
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
      </CardContent>
    </Card>
  );
}

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-brand-100 bg-card shadow-sm"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-3 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  hasFilters,
  onClear,
  onRefresh,
}: {
  hasFilters: boolean;
  onClear: () => void;
  onRefresh: () => void;
}) {
  return (
    <div className="mx-auto mt-2 max-w-xl rounded-3xl border border-dashed border-brand-200 bg-card/70 px-6 py-14 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
        <SearchX className="size-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-foreground">
        {hasFilters
          ? "মিলে যাওয়া কোনো সার্ভিস নেই"
          : "এই মুহূর্তে কোনো সার্ভিস উপলব্ধ নেই"}
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {hasFilters
          ? "অন্য কিছু লিখে খুঁজুন অথবা সব সার্ভিস দেখতে ফিল্টার মুছে দিন।"
          : "অনুমোদিত ও উপলব্ধ সার্ভিসগুলো এখানে দেখা যাবে। অনুগ্রহ করে কিছুক্ষণ পরে আবার দেখুন বা পেজটি রিফ্রেশ করুন।"}
      </p>
      {hasFilters ? (
        <Button
          type="button"
          variant="outline"
          onClick={onClear}
          className="mt-5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
        >
          <RotateCcw className="size-4" />
          ফিল্টার মুছুন
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={onRefresh}
          className="mt-5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
        >
          <RefreshCw className="size-4" />
          রিফ্রেশ
        </Button>
      )}
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="mx-auto mt-2 max-w-xl rounded-3xl border border-dashed border-rose-200 bg-card/70 px-6 py-14 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
        <TriangleAlert className="size-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-foreground">
        সার্ভিস লোড করা যায়নি
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
      >
        <RefreshCw className="size-4" />
        আবার চেষ্টা করুন
      </Button>
    </div>
  );
}

function ServiceModeIcon({
  mode,
  className,
}: {
  mode: string;
  className?: string;
}) {
  const Icon = mode === "Shop Drop-off" ? Store : Home;
  return <Icon className={className} />;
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
