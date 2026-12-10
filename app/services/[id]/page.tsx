import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  DollarSign,
  Home,
  Info,
  MapPin,
  ShieldCheck,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { RequestRepairButton } from "@/components/services/request-repair-button";
import { ServiceImage } from "@/components/services/service-image";
import { getServiceById } from "@/lib/actions/services";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const instant = false;

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await getServiceById(id);

  // Only approved and available services can be viewed by customers.
  if (
    !service ||
    service.approvalStatus !== "approved" ||
    service.isAvailable !== true
  ) {
    notFound();
  }

  const ModeIcon = service.serviceMode === "Shop Drop-off" ? Store : Home;
  const technicianName = getTechnicianName(service.technicianName);
  const technicianBio = `A trusted Hater Kache technician serving ${service.serviceArea}. Specialises in ${service.category.toLowerCase()} services with transparent pricing and admin-approved listings.`;

  // Repair requests are for customers only. Technicians and admins see the
  // button disabled, and logged-out visitors are sent to sign in first.
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user?.role;
  const isLoggedIn = Boolean(session?.user);
  const isCustomer = isLoggedIn && role === "customer";
  const isStaff = role === "technician" || role === "admin";
  const signInHref = `/sign-in?redirect=${encodeURIComponent(
    `/services/${service._id}`
  )}`;

  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-80 rounded-full bg-accent/70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] opacity-40 [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden>/</span>
          <Link
            href="/services"
            className="transition-colors hover:text-primary"
          >
            Services
          </Link>
          <span aria-hidden>/</span>
          <span className="max-w-48 truncate font-medium text-foreground sm:max-w-xs">
            {service.title}
          </span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Large image */}
          <div className="relative">
            <ServiceImage
              src={service.serviceImage}
              alt={service.title}
              className="aspect-[4/3] w-full rounded-3xl border border-orange-100 shadow-sm lg:aspect-[5/4]"
              iconClassName="size-16"
            />

            <Badge className="absolute left-4 top-4 border-white/70 bg-white/90 text-orange-700 shadow-sm backdrop-blur hover:bg-white/90">
              {service.category}
            </Badge>
          </div>

          {/* Summary */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-emerald-700"
              >
                <BadgeCheck />
                Approved &amp; available
              </Badge>
              <Badge
                variant="outline"
                className="border-orange-200 bg-orange-50 text-orange-700"
              >
                <ModeIcon className="size-3" />
                {service.serviceMode}
              </Badge>
            </div>

            <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
              {service.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0 text-primary" />
                {service.serviceArea}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-4 shrink-0 text-primary" />
                {service.estimatedDuration}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {service.description}
            </p>

            {/* Price panel */}
            <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Starting price
                </p>
                <p className="text-2xl font-extrabold leading-tight text-primary">
                  ${service.basePrice}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Final price may vary after inspection.
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-card text-primary shadow-sm">
                <DollarSign className="size-5" />
              </span>
            </div>

            {/* Request repair — customers only */}
            <div className="mt-4">
              {isCustomer && session?.user ? (
                <RequestRepairButton
                  serviceId={service._id}
                  serviceTitle={service.title}
                  technicianName={technicianName}
                  customerName={session.user.name}
                  customerEmail={session.user.email}
                />
              ) : isStaff ? (
                <div className="space-y-2">
                  <Button
                    type="button"
                    size="lg"
                    disabled
                    className="h-11 w-full gap-2 rounded-xl text-sm font-semibold"
                  >
                    <Wrench className="size-4" />
                    Request Repair
                  </Button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs font-medium text-muted-foreground">
                    <Info className="size-3.5 shrink-0" />
                    Only customers can request a repair.
                  </p>
                </div>
              ) : (
                <Link
                  href={signInHref}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 w-full gap-2 rounded-xl text-sm font-semibold"
                  )}
                >
                  <Wrench className="size-4" />
                  Request Repair
                </Link>
              )}
            </div>

            <div className="mt-6">
              <Link
                href="/services"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "gap-2 rounded-xl border-orange-200 bg-card text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                )}
              >
                <ArrowLeft className="size-4" />
                Back to all services
              </Link>
            </div>
          </div>
        </div>

        {/* Details + technician */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-orange-100 bg-card p-5 shadow-sm sm:p-6 lg:col-span-2">
            <h2 className="text-base font-bold text-foreground">
              Service details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <DetailItem
                icon={ModeIcon}
                label="Service mode"
                value={service.serviceMode}
              />
              <DetailItem
                icon={MapPin}
                label="Service area"
                value={service.serviceArea}
              />
              <DetailItem
                icon={Clock}
                label="Estimated duration"
                value={service.estimatedDuration}
              />
              <DetailItem
                icon={DollarSign}
                label="Starting price"
                value={`$${service.basePrice}`}
              />
            </div>
          </div>

          {/* Technician summary */}
          <div className="rounded-3xl border border-orange-100 bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Your technician
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-primary to-[#FB923C] text-lg font-bold text-primary-foreground">
                {service.technicianImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.technicianImage}
                    alt={technicianName}
                    className="size-full object-cover"
                  />
                ) : (
                  getInitial(service.technicianName)
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {technicianName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Hater Kache technician
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3.5 shrink-0 text-primary" />
                Serves {service.serviceArea}
              </p>
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 shrink-0 text-primary" />
                Admin-approved service
              </p>
            </div>

            <p className="mt-4 border-t border-orange-100 pt-4 text-sm leading-relaxed text-muted-foreground">
              {technicianBio}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-foreground">
          {value}
        </p>
      </div>
    </div>
  );
}

function getTechnicianName(name: string) {
  const value = name.trim();

  if (!value) {
    return "Hater Kache Technician";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getInitial(name: string) {
  return getTechnicianName(name).charAt(0).toUpperCase();
}
