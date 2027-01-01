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
import {
  getAllServices,
  updateServiceApproval,
  type ApprovalStatus,
  type Service,
} from "@/lib/actions/services";
import { cn } from "@/lib/utils";
import {
  APPROVAL_STATUS_LABELS,
  categoryLabel,
  DATE_LOCALE,
  serviceModeLabel,
  translateMessage,
} from "@/lib/i18n";

type ApprovalFilter = "all" | ApprovalStatus;

const filterTabs: { id: ApprovalFilter; label: string }[] = [
  { id: "pending", label: "অপেক্ষমাণ" },
  { id: "approved", label: "অনুমোদিত" },
  { id: "rejected", label: "প্রত্যাখ্যাত" },
  { id: "all", label: "সব" },
];

const approvalStyles: Record<
  ApprovalStatus,
  { label: string; badge: string; dot: string }
> = {
  pending: {
    label: APPROVAL_STATUS_LABELS.pending,
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  approved: {
    label: APPROVAL_STATUS_LABELS.approved,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: APPROVAL_STATUS_LABELS.rejected,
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

  return date.toLocaleDateString(DATE_LOCALE, {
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
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "সার্ভিসসমূহ লোড করা যায়নি।"
            )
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
      await updateServiceApproval(service._id, nextStatus);
      toast.success(
        nextStatus === "approved"
          ? `"${service.title}" অনুমোদিত হয়েছে এবং এখন সবার জন্য প্রকাশ্যে আছে।`
          : `"${service.title}" প্রত্যাখ্যাত হয়েছে এবং গ্রাহকদের থেকে লুকিয়ে রাখা হয়েছে।`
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
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "অনুমোদনের অবস্থা আপডেট করা যায়নি।"
        )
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
      label: "মোট সার্ভিস",
      value: services.length,
      icon: ListChecks,
      className: "bg-brand-50 text-brand-600",
    },
    {
      label: "পর্যালোচনার অপেক্ষায়",
      value: pendingCount,
      icon: Clock,
      className: "bg-amber-50 text-amber-600",
    },
    {
      label: "অনুমোদিত",
      value: approvedCount,
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "প্রত্যাখ্যাত",
      value: rejectedCount,
      icon: XCircle,
      className: "bg-rose-50 text-rose-600",
    },
  ];

  const emptyCopy: Record<ApprovalFilter, { title: string; hint: string }> = {
    pending: {
      title: "পর্যালোচনার অপেক্ষায় কিছু নেই",
      hint: "জমা দেওয়া সব সার্ভিস পর্যালোচনা করা হয়েছে। নতুন জমা দেওয়া সার্ভিস এখানে দেখা যাবে।",
    },
    approved: {
      title: "এখনো কোনো অনুমোদিত সার্ভিস নেই",
      hint: "কোনো অপেক্ষমাণ সার্ভিস অনুমোদন করুন, সেটি গ্রাহকদের তালিকায় দেখা যাবে।",
    },
    rejected: {
      title: "কোনো প্রত্যাখ্যাত সার্ভিস নেই",
      hint: "প্রত্যাখ্যাত সার্ভিসগুলো এখানে দেখা যাবে, যাতে আপনি সেগুলো আবার পর্যালোচনা করতে পারেন।",
    },
    all: {
      title: "এখনো কোনো সার্ভিস নেই",
      hint: "টেকনিশিয়ানদের যোগ করা সার্ভিস অনুমোদনের জন্য এখানে দেখা যাবে।",
    },
  };

  return (
    <div>
      <DashboardPageHeader
        eyebrow="অ্যাডমিন · সার্ভিসসমূহ"
        title="সার্ভিস অনুমোদন"
        description="টেকনিশিয়ানদের জমা দেওয়া প্রতিটি সার্ভিস পর্যালোচনা করুন। অনুমোদিত সার্ভিস গ্রাহকদের জন্য প্রকাশ্যে আসে; প্রত্যাখ্যাত সার্ভিস লুকানো থাকে।"
        icon={ShieldCheck}
      />

      <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-brand-100 bg-card p-4 shadow-sm sm:p-5"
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
                    : "border-brand-100 bg-card text-muted-foreground hover:border-brand-200 hover:text-foreground"
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[11px] font-bold",
                    isActive
                      ? "bg-white/25 text-primary-foreground"
                      : "bg-brand-50 text-brand-600"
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
            ? "সার্ভিসসমূহ লোড হচ্ছে..."
            : `${pendingCount}টি সার্ভিস পর্যালোচনার অপেক্ষায় আছে`}
        </p>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-brand-100 bg-card shadow-sm">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="border-brand-100 bg-brand-50/50 hover:bg-brand-50/50">
              <TableHead className="pl-5 sm:pl-6">সার্ভিস</TableHead>
              <TableHead>টেকনিশিয়ান</TableHead>
              <TableHead>এলাকা</TableHead>
              <TableHead>মূল্য</TableHead>
              <TableHead>জমা দেওয়ার তারিখ</TableHead>
              <TableHead>অবস্থা</TableHead>
              <TableHead className="pr-5 text-right sm:pr-6">
                কাজ
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-brand-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    সার্ভিসসমূহ লোড হচ্ছে...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    সার্ভিসসমূহ লোড করা যায়নি
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    আপনার ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                    className="mt-4 gap-1.5 rounded-xl border-brand-200 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
                  >
                    <RefreshCw className="size-3.5" />
                    আবার চেষ্টা করুন
                  </Button>
                </TableCell>
              </TableRow>
            ) : visibleServices.length === 0 ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={7} className="py-12 text-center">
                  <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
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
                      "border-brand-100",
                      isPending
                        ? "border-l-2 border-l-amber-300 bg-amber-50/30 hover:bg-amber-50/60"
                        : "hover:bg-brand-50/40"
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
                            className="max-w-[170px] truncate text-sm font-semibold text-foreground"
                            title={service.title}
                          >
                            {service.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="rounded-full border border-brand-100 bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-600">
                              {categoryLabel(service.category)}
                            </span>
                            <span className="truncate">
                              {serviceModeLabel(service.serviceMode)}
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
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700">
                            {initialsOf(
                              service.technicianName,
                              service.technicianEmail
                            )}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p
                            className="max-w-[130px] truncate text-sm font-medium text-foreground"
                            title={service.technicianName}
                          >
                            {service.technicianName || "অজানা"}
                          </p>
                          <p
                            className="max-w-[130px] truncate text-xs text-muted-foreground"
                            title={service.technicianEmail}
                          >
                            {service.technicianEmail}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="flex max-w-[120px] items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0 text-brand-400" />
                        <span
                          className="truncate"
                          title={service.serviceArea || "এলাকা উল্লেখ করা হয়নি"}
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
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {isSaving ? (
                          <Loader2 className="size-4 animate-spin text-brand-500" />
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
                                অনুমোদন করুন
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
                                প্রত্যাখ্যান করুন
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
        {visibleServices.length}টি সার্ভিস দেখানো হচ্ছে
        {filter === "all" ? "" : ` · ${activeTab.label}`} · প্রত্যাখ্যাত সার্ভিস
        টেকনিশিয়ান সম্পাদনা করে আবার পর্যালোচনার জন্য জমা দিতে পারে।
      </p>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !savingId) setRejectTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>এই সার্ভিসটি প্রত্যাখ্যান করবেন?</DialogTitle>
            <DialogDescription>
              {rejectTarget
                ? `"${rejectTarget.title}" গ্রাহকদের থেকে লুকিয়ে রাখা হবে। টেকনিশিয়ান এটি সম্পাদনা করে আবার পর্যালোচনার জন্য জমা দিতে পারবেন।`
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
              বাতিল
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
              সার্ভিস প্রত্যাখ্যান করুন
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
