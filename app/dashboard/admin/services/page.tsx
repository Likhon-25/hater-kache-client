"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ListChecks,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import { ServiceImage } from "@/components/services/service-image";
import { useSession } from "@/lib/auth-client";
import {
  getAllServices,
  updateServiceApproval,
  type ApprovalStatus,
  type Service,
} from "@/lib/actions/services";
import { cn } from "@/lib/utils";

type ApprovalFilter = "all" | ApprovalStatus;

const filterTabs: { id: ApprovalFilter; label: string }[] = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
];

const approvalStyles: Record<
  ApprovalStatus,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: "Pending",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
};

const statusOrder: Record<ApprovalStatus, number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function initialsOf(name?: string, fallback?: string) {
  const source = name?.trim() || fallback || "?";
  const words = source.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export default function AdminServicesPage() {
  const { data: session } = useSession();
  const adminEmail = session?.user?.email || "";

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<ApprovalFilter>("pending");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Service | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      try {
        const data = await getAllServices();
        if (!cancelled) {
          setServices(data);
          setHasError(false);
        }
      } catch (error) {
        if (!cancelled) {
          setHasError(true);
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load services."
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setHasError(false);
    setReloadKey((current) => current + 1);
  }

  function countFor(tabId: ApprovalFilter) {
    if (tabId === "all") return services.length;
    return services.filter((service) => service.approvalStatus === tabId)
      .length;
  }

  async function handleApproval(service: Service, nextStatus: ApprovalStatus) {
    if (service.approvalStatus === nextStatus || savingId) return;

    const previousStatus = service.approvalStatus;
    setSavingId(service._id);

    // Update the row immediately, then save the decision to MongoDB.
    setServices((current) =>
      current.map((item) =>
        item._id === service._id
          ? { ...item, approvalStatus: nextStatus }
          : item
      )
    );

    try {
      await updateServiceApproval(service._id, nextStatus, adminEmail);
      toast.success(
        nextStatus === "approved"
          ? `"${service.title}" is approved and now live for customers.`
          : `"${service.title}" was rejected and hidden from customers.`
      );
      setRejectTarget(null);
    } catch (error) {
      // Put the old status back if saving failed.
      setServices((current) =>
        current.map((item) =>
          item._id === service._id
            ? { ...item, approvalStatus: previousStatus }
            : item
        )
      );
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the approval status."
      );
    } finally {
      setSavingId(null);
    }
  }

  const visibleServices = services
    .filter((service) =>
      filter === "all" ? true : service.approvalStatus === filter
    )
    .slice()
    .sort((a, b) => {
      // In the "All" view, services waiting for review always come first.
      if (filter === "all") {
        const byStatus =
          statusOrder[a.approvalStatus] - statusOrder[b.approvalStatus];
        if (byStatus !== 0) return byStatus;
      }

      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });

  const activeTab =
    filterTabs.find((tab) => tab.id === filter) ?? filterTabs[0];

  const pendingCount = countFor("pending");
  const approvedCount = countFor("approved");
  const rejectedCount = countFor("rejected");

  const stats = [
    {
      label: "Total services",
      value: services.length,
      icon: ListChecks,
      className: "bg-orange-50 text-orange-600",
    },
    {
      label: "Pending review",
      value: pendingCount,
      icon: Clock,
      className: "bg-amber-50 text-amber-600",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      className: "bg-rose-50 text-rose-600",
    },
  ];

  const emptyCopy: Record<ApprovalFilter, { title: string; hint: string }> = {
    pending: {
      title: "Nothing waiting for review",
      hint: "Every submitted service has been reviewed. New submissions will appear here.",
    },
    approved: {
      title: "No approved services yet",
      hint: "Approve a pending service and it will be listed for customers.",
    },
    rejected: {
      title: "No rejected services",
      hint: "Rejected services will appear here so you can review them again.",
    },
    all: {
      title: "No services yet",
      hint: "Services added by technicians will appear here for approval.",
    },
  };

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Services"
        title="Service approval"
        description="Review every service technicians submit. Approved services go live for customers; rejected services stay hidden."
        icon={ShieldCheck}
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-orange-100 bg-card p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  stat.className
                )}
              >
                <stat.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {isLoading ? "…" : stat.value}
                </p>
                <p className="truncate text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filterTabs.map((tab) => {
            const isActive = filter === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-orange-100 bg-card text-muted-foreground hover:border-orange-200 hover:text-foreground"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] font-bold",
                    isActive
                      ? "bg-white/25 text-primary-foreground"
                      : "bg-orange-50 text-orange-600"
                  )}
                >
                  {isLoading ? "–" : countFor(tab.id)}
                </span>
              </button>
            );
          })}
        </div>

        <p className="shrink-0 text-xs text-muted-foreground sm:text-right">
          {isLoading
            ? "Loading services..."
            : `${pendingCount} ${pendingCount === 1 ? "service" : "services"} waiting for review`}
        </p>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="border-orange-100 bg-orange-50/50 hover:bg-orange-50/50">
              <TableHead className="pl-5 sm:pl-6">Service</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-5 text-right sm:pr-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-orange-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Loading services...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Could not load services
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Please check your connection and try again.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="mt-4 gap-1.5 rounded-xl border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </Button>
                </TableCell>
              </TableRow>
            ) : visibleServices.length === 0 ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Wrench className="size-5" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-foreground">
                    {emptyCopy[filter].title}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                    {emptyCopy[filter].hint}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              visibleServices.map((service) => {
                const approval = approvalStyles[service.approvalStatus];
                const isSaving = savingId === service._id;
                const isLocked = savingId !== null;
                const isPending = service.approvalStatus === "pending";

                return (
                  <TableRow
                    key={service._id}
                    className={cn(
                      "border-orange-100",
                      isPending
                        ? "border-l-2 border-l-amber-300 bg-amber-50/30 hover:bg-amber-50/60"
                        : "hover:bg-orange-50/40"
                    )}
                  >
                    <TableCell className="py-3 pl-5 sm:pl-6">
                      <div className="flex items-center gap-3">
                        <ServiceImage
                          src={service.serviceImage}
                          alt={service.title}
                          className="size-11 shrink-0 rounded-xl"
                          iconClassName="size-4"
                        />
                        <div className="min-w-0">
                          <p
                            className="max-w-[220px] truncate text-sm font-semibold text-foreground"
                            title={service.title}
                          >
                            {service.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="rounded-full border border-orange-100 bg-orange-50 px-1.5 py-0.5 text-[10px] font-semibold text-orange-600">
                              {service.category}
                            </span>
                            <span className="truncate">
                              {service.serviceMode}
                            </span>
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        {service.technicianImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={service.technicianImage}
                            alt={service.technicianName}
                            className="size-8 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[10px] font-bold text-orange-700">
                            {initialsOf(
                              service.technicianName,
                              service.technicianEmail
                            )}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p
                            className="max-w-[170px] truncate text-sm font-medium text-foreground"
                            title={service.technicianName}
                          >
                            {service.technicianName || "Unknown"}
                          </p>
                          <p
                            className="max-w-[170px] truncate text-xs text-muted-foreground"
                            title={service.technicianEmail}
                          >
                            {service.technicianEmail}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="flex max-w-[160px] items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0 text-orange-400" />
                        <span
                          className="truncate"
                          title={service.serviceArea || "Area not specified"}
                        >
                          {service.serviceArea || "—"}
                        </span>
                      </span>
                    </TableCell>

                    <TableCell className="text-sm font-bold text-foreground">
                      {formatMoney(service.basePrice)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(service.createdAt)}
                    </TableCell>

                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          approval.badge
                        )}
                      >
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            approval.dot
                          )}
                        />
                        {approval.label}
                      </span>
                    </TableCell>

                    <TableCell className="pr-5 sm:pr-6">
                      <div className="flex items-center justify-end gap-2">
                        {isSaving ? (
                          <Loader2 className="size-4 animate-spin text-orange-500" />
                        ) : (
                          <>
                            {service.approvalStatus !== "approved" ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                  handleApproval(service, "approved")
                                }
                                disabled={isLocked}
                                className="h-8 gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                              >
                                <CheckCircle2 className="size-3.5" />
                                Approve
                              </Button>
                            ) : null}

                            {service.approvalStatus !== "rejected" ? (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setRejectTarget(service)}
                                disabled={isLocked}
                                className="h-8 gap-1 rounded-lg border-rose-200 px-2.5 text-xs text-rose-700 hover:bg-rose-50 hover:text-rose-800 disabled:opacity-50"
                              >
                                <XCircle className="size-3.5" />
                                Reject
                              </Button>
                            ) : null}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Showing {visibleServices.length}{" "}
        {visibleServices.length === 1 ? "service" : "services"}
        {filter === "all" ? "" : ` · ${activeTab.label.toLowerCase()}`} ·
        Technicians can edit a rejected service and resubmit it for review.
      </p>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !savingId) setRejectTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject this service?</DialogTitle>
            <DialogDescription>
              {rejectTarget
                ? `"${rejectTarget.title}" will be hidden from customers. The technician can edit it and resubmit for review.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectTarget(null)}
              disabled={Boolean(savingId)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() =>
                rejectTarget && handleApproval(rejectTarget, "rejected")
              }
              disabled={Boolean(savingId)}
            >
              {rejectTarget && savingId === rejectTarget._id ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              Reject service
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
