"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Clock,
  Home,
  MapPin,
  RefreshCw,
  SearchX,
  ShieldCheck,
  Store,
  TriangleAlert,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicServices, type Service } from "@/lib/actions/services";
import { cn } from "@/lib/utils";

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      try {
        const data = await getPublicServices();

        if (!cancelled) {
          setServices(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load services. Please try again."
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
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }

  const showCount = !isLoading && !error;

  return (
    <div>
      {/* Page header */}
      <section className="relative isolate overflow-hidden border-b border-orange-100/80">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-accent/70 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] opacity-40 [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-12 sm:pt-16 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-card/80 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur">
            <ShieldCheck className="size-4" />
            Admin-approved services only
          </div>

          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Find the right fix,{" "}
            <span className="text-primary">from trusted technicians</span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every service below has been reviewed and approved by the FixMate
            team. Pick the service you need and get your device fixed.
          </p>
        </div>
      </section>

      {/* Service grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Available services
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Only approved and currently available services are shown here.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {showCount ? (
              <Badge
                variant="outline"
                className="w-fit rounded-full border-orange-200 bg-card px-3 py-1 text-xs font-semibold text-primary"
              >
                {services.length}{" "}
                {services.length === 1 ? "service" : "services"} available
              </Badge>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRetry}
              disabled={isLoading}
              className="rounded-xl border-orange-200 bg-card text-orange-700 hover:bg-orange-50 hover:text-orange-800"
            >
              <RefreshCw
                className={cn("size-3.5", isLoading && "animate-spin")}
              />
              Refresh
            </Button>
          </div>
        </div>

        {isLoading ? (
          <ServicesSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : services.length === 0 ? (
          <EmptyState onRefresh={handleRetry} />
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

function ServiceCard({ service }: { service: Service }) {
  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-3xl border border-orange-100 bg-card shadow-sm ring-0 transition-all duration-300",
        "[--card-spacing:0px] hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-200/40"
      )}
    >
      <div className="relative">
        <ServiceImage
          src={service.serviceImage}
          alt={service.title}
          className="aspect-[4/3] w-full"
          imageClassName="transition-transform duration-500 group-hover:scale-105"
        />

        <Badge className="absolute left-3 top-3 border-white/70 bg-white/90 text-orange-700 shadow-sm backdrop-blur hover:bg-white/90">
          {service.category}
        </Badge>

        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          <ServiceModeIcon mode={service.serviceMode} className="size-3.5" />
          {service.serviceMode}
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
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[11px] font-bold text-orange-700">
            {getInitial(service.technicianName)}
          </span>
          <p className="min-w-0 truncate text-xs font-medium text-foreground/80">
            {getTechnicianName(service.technicianName)}
          </p>
          <BadgeCheck className="size-4 shrink-0 text-emerald-600" />
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="line-clamp-1">{service.serviceArea}</span>
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-orange-100 pt-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Starting from
            </p>
            <p className="text-lg font-extrabold leading-tight text-primary">
              ${service.basePrice}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700">
            <Clock className="size-3.5" />
            {service.estimatedDuration}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceImage({
  src,
  alt,
  className,
  imageClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-orange-50",
        className
      )}
    >
      {/* Fallback icon stays behind the photo in case the image is missing. */}
      <span className="absolute inset-0 flex items-center justify-center text-orange-300">
        <Wrench className="size-10" />
      </span>

      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={cn(
            "absolute inset-0 size-full object-cover",
            imageClassName
          )}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : null}
    </div>
  );
}

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-orange-100 bg-card shadow-sm"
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

function EmptyState({ onRefresh }: { onRefresh: () => void }) {
  return (
    <div className="mx-auto mt-2 max-w-xl rounded-3xl border border-dashed border-orange-200 bg-card/70 px-6 py-14 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
        <SearchX className="size-7" />
      </span>
      <h3 className="mt-4 text-base font-bold text-foreground">
        No services available right now
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Approved and available services will appear here. Please check back
        soon or refresh the page.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRefresh}
        className="mt-5 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
      >
        <RefreshCw className="size-4" />
        Refresh
      </Button>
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
        Could not load services
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {message}
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        className="mt-5 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
      >
        <RefreshCw className="size-4" />
        Try again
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
    return "FixMate Technician";
  }

  // Stored names are sometimes all lowercase, so show them nicely.
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getInitial(name: string) {
  return getTechnicianName(name).charAt(0).toUpperCase();
}
