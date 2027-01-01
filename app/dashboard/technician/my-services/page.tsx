"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  Clock,
  DollarSign,
  Hash,
  Home,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  MapPin,
  Pencil,
  PlusCircle,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import { ServiceImage } from "@/components/services/service-image";
import {
  APPROVAL_STATUS_LABELS,
  SERVICE_MODES,
  categoryLabel,
  serviceModeLabel,
  translateMessage,
} from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { getCategories } from "@/lib/actions/categories";
import {
  deleteService as deleteServiceRequest,
  getServicesByTechnician,
  updateService,
  uploadServiceImage,
  type ApprovalStatus,
  type Service,
} from "@/lib/actions/services";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 rounded-xl border-brand-100 bg-brand-50/30 text-sm focus-visible:border-brand-300 focus-visible:ring-brand-200";

const approvalStyles: Record<
  ApprovalStatus,
  { label: string; className: string }
> = {
  pending: {
    label: APPROVAL_STATUS_LABELS.pending,
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  approved: {
    label: APPROVAL_STATUS_LABELS.approved,
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: APPROVAL_STATUS_LABELS.rejected,
    className: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

export default function MyServicesPage() {
  const { data: session, isPending } = useSession();
  const technicianEmail = session?.user?.email || "";

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    async function loadServices() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      if (!technicianEmail) {
        setServices([]);
        setIsLoading(false);
        return;
      }

      try {
        const data = await getServicesByTechnician();
        if (!cancelled) setServices(data);
      } catch (error) {
        if (!cancelled) {
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "আপনার সার্ভিসগুলো লোড করা যায়নি।"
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
  }, [isPending, technicianEmail]);

  async function handleToggleAvailability(service: Service) {
    const nextValue = !service.isAvailable;

    // Update the switch immediately, then save it to MongoDB.
    setServices((current) =>
      current.map((item) =>
        item._id === service._id
          ? { ...item, isAvailable: nextValue }
          : item
      )
    );
    setTogglingId(service._id);

    try {
      await updateService(service._id, { isAvailable: nextValue });
      toast.success(
        nextValue
          ? "সার্ভিসটি এখন উপলব্ধ।"
          : "সার্ভিসটি এখন অনুপলব্ধ এবং গ্রাহকদের থেকে লুকানো।"
      );
    } catch (error) {
      // Put the switch back if saving failed.
      setServices((current) =>
        current.map((item) =>
          item._id === service._id
            ? { ...item, isAvailable: service.isAvailable }
            : item
        )
      );
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "উপলব্ধতা হালনাগাদ করা যায়নি।"
        )
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDeleteService() {
    if (!deleteTarget) return;

    setIsDeleting(true);

    try {
      await deleteServiceRequest(deleteTarget._id);
      setServices((current) =>
        current.filter((service) => service._id !== deleteTarget._id)
      );
      toast.success("সার্ভিসটি সফলভাবে মুছে ফেলা হয়েছে।");
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "সার্ভিসটি মোছা যায়নি।"
        )
      );
    } finally {
      setIsDeleting(false);
    }
  }

  const pendingCount = services.filter(
    (service) => service.approvalStatus === "pending"
  ).length;
  const availableCount = services.filter(
    (service) => service.isAvailable
  ).length;

  const stats = [
    {
      label: "মোট সার্ভিস",
      value: services.length,
      icon: ListChecks,
      iconClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "অনুমোদনের অপেক্ষায়",
      value: pendingCount,
      icon: Clock,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "এখন উপলব্ধ",
      value: availableCount,
      icon: ShieldCheck,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="টেকনিশিয়ান · আমার সার্ভিসসমূহ"
        title="আমার সার্ভিসসমূহ"
        description="আপনি যে সার্ভিসগুলো দিচ্ছেন তা দেখুন, বিবরণ সম্পাদনা করুন এবং গ্রাহকরা সেগুলো বুক করতে পারবে কি না তা নিয়ন্ত্রণ করুন।"
        icon={Wrench}
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            size="sm"
            className="rounded-2xl border border-brand-100 shadow-sm ring-0"
          >
            <CardContent className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  stat.iconClass
                )}
              >
                <stat.icon className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold text-foreground">
                  {stat.value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            সার্ভিসের তালিকা
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            সম্পাদনা সংরক্ষণ করলে সার্ভিসটি আবার অনুমোদনের অপেক্ষায় চলে যাবে।
          </p>
        </div>

        <Link
          href="/dashboard/technician/add-service"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-9 shrink-0 gap-1.5 rounded-xl border-brand-200 bg-white px-3 text-sm text-brand-700 hover:bg-brand-50 hover:text-brand-800"
          )}
        >
          <PlusCircle className="size-4" />
          সার্ভিস যোগ করুন
        </Link>
      </div>

      <div className="mt-5">
        {isLoading ? (
          <div className="rounded-2xl border border-brand-100 bg-card py-12 text-center shadow-sm">
            <Loader2 className="mx-auto size-5 animate-spin text-brand-500" />
            <p className="mt-2 text-xs text-muted-foreground">
              আপনার সার্ভিসগুলো লোড হচ্ছে...
            </p>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-brand-100 bg-card px-6 py-12 text-center shadow-sm">
            <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
              <Wrench className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              {technicianEmail
                ? "এখনো কোনো সার্ভিস যোগ করা হয়নি"
                : "আপনার সার্ভিস দেখতে সাইন ইন করুন"}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {technicianEmail
                ? "আপনার প্রথম সার্ভিস যোগ করুন, জমা দিলে সেটি এখানে দেখা যাবে।"
                : "আপনি যে সার্ভিসগুলো দেন তা পরিচালনা করতে টেকনিশিয়ান হিসেবে সাইন ইন করুন।"}
            </p>
            {technicianEmail ? (
              <Link
                href="/dashboard/technician/add-service"
                className={cn(
                  buttonVariants(),
                  "mt-4 h-9 gap-1.5 rounded-xl px-3 text-xs"
                )}
              >
                <PlusCircle className="size-3.5" />
                আপনার প্রথম সার্ভিস যোগ করুন
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="space-y-5">
            {services.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                isToggling={togglingId === service._id}
                onToggle={() => handleToggleAvailability(service)}
                onEdit={() => setEditingService(service)}
                onDelete={() => setDeleteTarget(service)}
              />
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        {services.length}টি সার্ভিস দেখানো হচ্ছে · অনুপলব্ধ সার্ভিস গ্রাহকদের
        থেকে লুকানো থাকে।
      </p>

      {editingService ? (
        <EditServiceDialog
          key={editingService._id}
          service={editingService}
          onClose={() => setEditingService(null)}
          onSaved={(updatedService) => {
            setServices((current) =>
              current.map((service) =>
                service._id === updatedService._id ? updatedService : service
              )
            );
            setEditingService(null);
          }}
        />
      ) : null}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>এই সার্ভিসটি মুছে ফেলবেন?</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `"${deleteTarget.title}" স্থায়ীভাবে মুছে ফেলা হবে। এই কাজটি আর ফিরিয়ে আনা যাবে না।`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              বাতিল
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteService}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              {isDeleting ? "মুছে ফেলা হচ্ছে..." : "সার্ভিস মুছে ফেলুন"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function getTicket(service: Service) {
  return `#${service._id.slice(-6).toUpperCase()}`;
}

function formatMoney(value: number) {
  return `$${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

// One service shown as a full-width card, styled like the customer's
// My Bookings cards: image + details on the left, dashed summary on the right.
function ServiceCard({
  service,
  isToggling,
  onToggle,
  onEdit,
  onDelete,
}: {
  service: Service;
  isToggling: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const approval = approvalStyles[service.approvalStatus];
  const modeIcon = service.serviceMode === "Home Visit" ? Home : Store;

  return (
    <article className="overflow-hidden rounded-2xl border border-brand-100 bg-card shadow-sm transition-all hover:border-brand-200 hover:shadow-md group">
      <div className="flex flex-col lg:flex-row">
        {/* Left: service details */}
        <div className="min-w-0 flex-1 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <ServiceImage
              src={service.serviceImage}
              alt={service.title}
              className="size-16 shrink-0 rounded-2xl sm:size-[4.5rem]"
              iconClassName="size-6"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-bold text-foreground sm:text-lg">
                  {service.title}
                </h2>
                <span className="rounded-full border border-brand-100 bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-600">
                  {categoryLabel(service.category)}
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-medium text-foreground">
                {serviceModeLabel(service.serviceMode)}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {service.serviceArea || "এলাকা উল্লেখ করা হয়নি"}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <MetaRow
              icon={Clock}
              label="আনুমানিক সময়"
              value={service.estimatedDuration || "—"}
            />
            <MetaRow
              icon={modeIcon}
              label="সার্ভিসের ধরন"
              value={serviceModeLabel(service.serviceMode)}
            />
            <MetaRow
              icon={MapPin}
              label="সার্ভিস এলাকা"
              value={service.serviceArea || "—"}
              className="sm:col-span-2"
            />
          </div>

          {service.description ? (
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {service.description}
            </p>
          ) : null}
        </div>

        {/* Right: summary panel */}
        <aside className="flex flex-col gap-4 border-t border-dashed border-brand-200 bg-brand-50/20 p-5 sm:p-6 lg:w-72 lg:shrink-0 lg:border-l lg:border-t-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Hash className="size-3.5" />
              {getTicket(service)}
            </span>
            <Badge variant="outline" className={approval.className}>
              {approval.label}
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              উপলব্ধতা
            </span>
            <div className="flex items-center gap-2">
              <Switch
                checked={service.isAvailable}
                disabled={isToggling}
                onCheckedChange={onToggle}
                aria-label={`${service.title}-এর উপলব্ধতা পরিবর্তন করুন`}
              />
              <span
                className={cn(
                  "text-xs font-medium",
                  service.isAvailable
                    ? "text-emerald-700"
                    : "text-muted-foreground"
                )}
              >
                {service.isAvailable ? "উপলব্ধ" : "লুকানো"}
              </span>
            </div>
          </div>

          <div className="space-y-2 border-t border-dashed border-brand-200 pt-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <DollarSign className="size-3.5 text-brand-500" />
                বেস মূল্য
              </span>
              <span className="text-base font-bold text-primary">
                {formatMoney(service.basePrice)}
              </span>
            </div>
          </div>

          <div className="mt-auto flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={onEdit}
              className="flex-1 gap-2 rounded-xl border-brand-200 bg-card text-brand-700 hover:bg-brand-50 hover:text-brand-800"
            >
              <Pencil className="size-4" />
              সম্পাদনা করুন
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onDelete}
              className="flex-1 gap-2 rounded-xl border-rose-200 bg-card text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <Trash2 className="size-4" />
              মুছুন
            </Button>
          </div>
        </aside>
      </div>
    </article>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p
          className="mt-0.5 truncate text-sm font-medium text-foreground"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function EditServiceDialog({
  service,
  onClose,
  onSaved,
}: {
  service: Service;
  onClose: () => void;
  onSaved: (service: Service) => void;
}) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);

  // Load the category choices from the database (admins can add new ones).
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

  // Keep the service's current category selectable even if it was removed.
  const categoryOptions =
    service.category && !categories.includes(service.category)
      ? [service.category, ...categories]
      : categories;

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const basePrice = Number(formData.get("basePrice"));

    if (!basePrice || basePrice <= 0) {
      toast.error("বেস মূল্য অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।");
      return;
    }

    setIsSaving(true);

    try {
      let imageUrl = service.serviceImage;

      // Upload a replacement image only when the technician chooses one.
      if (imageFile) {
        const uploaded = await uploadServiceImage(imageFile);
        imageUrl = uploaded.url;
      }

      const payload = {
        title: String(formData.get("title") || ""),
        category: String(formData.get("category") || ""),
        description: String(formData.get("description") || ""),
        basePrice,
        estimatedDuration: String(formData.get("estimatedDuration") || ""),
        serviceMode: String(formData.get("serviceMode") || ""),
        serviceArea: String(formData.get("serviceArea") || ""),
        serviceImage: imageUrl,
        approvalStatus: "pending" as const,
        isAvailable: service.isAvailable,
      };

      await updateService(service._id, payload);
      onSaved({ ...service, ...payload });
      toast.success(
        "সার্ভিস হালনাগাদ করা হয়েছে। এটি আবার অ্যাডমিন অনুমোদনের অপেক্ষায় আছে।"
      );
      onClose();
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "সার্ভিসটি হালনাগাদ করা যায়নি।"
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>সার্ভিস সম্পাদনা করুন</DialogTitle>
          <DialogDescription>
            পরিবর্তন সংরক্ষণ করলে এই সার্ভিসটি আবার অনুমোদনের অপেক্ষায় চলে যাবে।
          </DialogDescription>
        </DialogHeader>

        <form
          key={service._id}
          onSubmit={handleSubmit}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="edit-title">শিরোনাম</Label>
            <Input
              id="edit-title"
              name="title"
              defaultValue={service.title}
              required
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-category">ক্যাটাগরি</Label>
            <Select
              id="edit-category"
              name="category"
              defaultValue={service.category}
              required
            >
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {categoryLabel(category)}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-price">বেস মূল্য (USD)</Label>
            <Input
              id="edit-price"
              name="basePrice"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={service.basePrice}
              required
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-duration">আনুমানিক সময়</Label>
            <Input
              id="edit-duration"
              name="estimatedDuration"
              defaultValue={service.estimatedDuration}
              required
              className={fieldClass}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-area">সার্ভিস এলাকা</Label>
            <Input
              id="edit-area"
              name="serviceArea"
              defaultValue={service.serviceArea}
              required
              className={fieldClass}
            />
          </div>

          <div className="space-y-3 sm:col-span-2">
            <Label>সার্ভিসের ধরন</Label>
            <RadioGroup
              name="serviceMode"
              defaultValue={service.serviceMode}
              required
              className="grid gap-2 sm:grid-cols-2"
            >
              {SERVICE_MODES.map((mode) => {
                const ModeIcon = mode.value === "Shop Drop-off" ? Store : Home;
                return (
                  <label
                    key={mode.value}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/30 px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-brand-50 has-[:checked]:border-brand-300 has-[:checked]:bg-brand-50"
                  >
                    <RadioGroupItem value={mode.value} />
                    <ModeIcon className="size-4 text-brand-500" />
                    {mode.label}
                  </label>
                );
              })}
            </RadioGroup>
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="edit-description">বিবরণ</Label>
            <Textarea
              id="edit-description"
              name="description"
              defaultValue={service.description}
              required
              className="min-h-28 rounded-xl border-brand-100 bg-brand-50/30 focus-visible:border-brand-300 focus-visible:ring-brand-200"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="edit-image">
              <ImageIcon className="size-3.5 text-brand-500" />
              সার্ভিসের ছবি
            </Label>
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/30 p-2">
              <label
                htmlFor="edit-image"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-200 focus-within:ring-2 focus-within:ring-brand-300"
              >
                <ImageIcon className="size-3.5" />
                নতুন ছবি বেছে নিন
                <input
                  id="edit-image"
                  name="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
              <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                {imageFile
                  ? imageFile.name
                  : "নতুন ছবি নির্বাচন করা হয়নি"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              বর্তমান ছবির জায়গায় নতুন ছবি বেছে নিন, অথবা আগের ছবিটিই রেখে দিন।
            </p>

            <div className="mt-2 overflow-hidden rounded-xl border border-brand-100 bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview || service.serviceImage}
                alt={`${service.title}-এর প্রিভিউ`}
                className="h-40 w-full rounded-lg object-cover"
              />
            </div>
          </div>

          <DialogFooter className="sm:col-span-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              বাতিল
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {isSaving ? "সংরক্ষণ করা হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
