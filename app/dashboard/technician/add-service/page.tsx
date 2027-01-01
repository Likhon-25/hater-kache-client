"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Home,
  Image as ImageIcon,
  ListChecks,
  Loader2,
  Mail,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import {
  APPROVAL_STATUS_LABELS,
  SERVICE_MODES,
  categoryLabel,
  serviceModeLabel,
  translateMessage,
} from "@/lib/i18n";
import { useSession } from "@/lib/auth-client";
import { getCategories } from "@/lib/actions/categories";
import { createService, type ServicePayload } from "@/lib/actions/services";
import { MAX_UPLOAD_LABEL, uploadImage } from "@/lib/upload-image";

type SavedService = ServicePayload & {
  _id?: string;
};

const fieldClass =
  "h-11 rounded-xl border-brand-100 bg-brand-50/30 text-sm focus-visible:border-brand-300 focus-visible:ring-brand-200";

export default function AddServicePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedService, setSavedService] = useState<SavedService | null>(null);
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

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    // Remove the old preview before showing a new one.
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const basePrice = Number(formData.get("basePrice"));

    if (!imageFile) {
      toast.error("অনুগ্রহ করে সার্ভিসের একটি ছবি বেছে নিন।");
      return;
    }

    if (!basePrice || basePrice <= 0) {
      toast.error("বেস মূল্য অবশ্যই একটি ধনাত্মক সংখ্যা হতে হবে।");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload the image through our server route so the ImgBB key stays private.
      // Large photos are compressed in the browser to stay under the upload limit.
      const uploaded = await uploadImage(imageFile);

      const service: ServicePayload = {
        title: String(formData.get("title") || ""),
        category: String(formData.get("category") || ""),
        description: String(formData.get("description") || ""),
        basePrice: basePrice,
        estimatedDuration: String(formData.get("estimatedDuration") || ""),
        serviceMode: String(formData.get("serviceMode") || ""),
        serviceArea: String(formData.get("serviceArea") || ""),
        serviceImage: uploaded.url,
        technicianName: user?.name || "",
        technicianEmail: user?.email || "",
        approvalStatus: "pending",
        isAvailable: true,
        createdAt: new Date().toISOString(),
      };

      // Save the service to the MongoDB `services` collection
      // through the Express API.
      const result = await createService(service);

      setSavedService({ ...service, _id: result.insertedId });
      toast.success(
        "সার্ভিস যোগ করা হয়েছে। এটি এখন অ্যাডমিন অনুমোদনের অপেক্ষায় আছে।"
      );

      // Clear the form for the next service.
      form.reset();
      setImageFile(null);

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview(null);
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        eyebrow="টেকনিশিয়ান · সার্ভিস যোগ করুন"
        title="নতুন সার্ভিস যোগ করুন"
        description="গ্রাহকদের জন্য একটি রিপেয়ার সার্ভিস তৈরি করুন। অ্যাডমিন অনুমোদন না করা পর্যন্ত নতুন সার্ভিস অপেক্ষমাণ থাকে।"
        icon={PlusCircle}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="rounded-3xl border border-brand-100 bg-card shadow-sm ring-0">
          <CardHeader className="border-b border-brand-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
                <Wrench className="size-4" />
              </span>
              সার্ভিসের বিবরণ
            </CardTitle>
            <CardDescription>
              নিচের ফর্মটি পূরণ করুন। সব ঘর আবশ্যক।
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
                <p className="text-sm font-semibold text-foreground">
                  টেকনিশিয়ান
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  এই তথ্যগুলো আপনার অ্যাকাউন্ট থেকে নেওয়া হয়েছে।
                </p>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="technician-name">
                      <UserRound className="size-3.5 text-brand-500" />
                      পূর্ণ নাম
                    </Label>
                    <Input
                      id="technician-name"
                      name="technicianName"
                      value={user?.name || ""}
                      placeholder={isPending ? "লোড হচ্ছে..." : "সাইন ইন করা হয়নি"}
                      readOnly
                      className={`${fieldClass} bg-white/70 text-muted-foreground`}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="technician-email">
                      <Mail className="size-3.5 text-brand-500" />
                      ইমেইল
                    </Label>
                    <Input
                      id="technician-email"
                      name="technicianEmail"
                      type="email"
                      value={user?.email || ""}
                      placeholder={isPending ? "লোড হচ্ছে..." : "সাইন ইন করা হয়নি"}
                      readOnly
                      className={`${fieldClass} bg-white/70 text-muted-foreground`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-title">শিরোনাম</Label>
                <Input
                  id="service-title"
                  name="title"
                  placeholder="যেমন: এসির গভীর পরিষ্কার"
                  required
                  className={fieldClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-category">ক্যাটাগরি</Label>
                  <Select
                    id="service-category"
                    name="category"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      ক্যাটাগরি বেছে নিন
                    </option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {categoryLabel(category)}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-price">বেস মূল্য (USD)</Label>
                  <Input
                    id="service-price"
                    name="basePrice"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="49"
                    required
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-duration">
                    আনুমানিক সময়
                  </Label>
                  <Input
                    id="service-duration"
                    name="estimatedDuration"
                    placeholder="যেমন: ১–২ ঘণ্টা"
                    required
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-area">সার্ভিস এলাকা</Label>
                  <Input
                    id="service-area"
                    name="serviceArea"
                    placeholder="যেমন: গুলশান, বনানী"
                    required
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>সার্ভিসের ধরন</Label>
                <RadioGroup
                  name="serviceMode"
                  defaultValue="Home Visit"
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

              <div className="space-y-2">
                <Label htmlFor="service-description">বিবরণ</Label>
                <Textarea
                  id="service-description"
                  name="description"
                  placeholder="এই সার্ভিসে কী কী অন্তর্ভুক্ত আছে তা বর্ণনা করুন।"
                  required
                  className="min-h-32 rounded-xl border-brand-100 bg-brand-50/30 focus-visible:border-brand-300 focus-visible:ring-brand-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-image">
                  <ImageIcon className="size-3.5 text-brand-500" />
                  সার্ভিসের ছবি
                </Label>
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/30 p-2">
                  <label
                    htmlFor="service-image"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-200 focus-within:ring-2 focus-within:ring-brand-300"
                  >
                    <ImageIcon className="size-3.5" />
                    ছবি বেছে নিন
                    <input
                      id="service-image"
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
                      : "কোনো ছবি নির্বাচন করা হয়নি"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  ছবিটি ImgBB-তে আপলোড করা হয়। সর্বোচ্চ আকার: {MAX_UPLOAD_LABEL}।
                  বড় ছবি স্বয়ংক্রিয়ভাবে ছোট করে নেওয়া হয়।
                </p>

                {imagePreview ? (
                  <div className="mt-2 overflow-hidden rounded-xl border border-brand-100 bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imagePreview}
                      alt="নির্বাচিত সার্ভিসের প্রিভিউ"
                      className="h-44 w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 truncate px-1 text-xs text-muted-foreground">
                      {imageFile?.name}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-brand-100 pt-5">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="h-11 gap-2 rounded-xl px-5 shadow-md shadow-brand-200"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  {isSubmitting ? "জমা দেওয়া হচ্ছে..." : "সার্ভিস যোগ করুন"}
                </Button>
                <Button
                  type="reset"
                  variant="outline"
                  size="lg"
                  disabled={isSubmitting}
                  onClick={() => {
                    setImageFile(null);
                    if (imagePreview) {
                      URL.revokeObjectURL(imagePreview);
                    }
                    setImagePreview(null);
                  }}
                  className="h-11 rounded-xl border-brand-200 bg-white px-5"
                >
                  ফর্ম খালি করুন
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit rounded-3xl border border-brand-100 bg-card shadow-sm ring-0 xl:sticky xl:top-24">
          <CardHeader>
            <CardTitle className="text-base">জমা দেওয়া সার্ভিস</CardTitle>
            <CardDescription>
              জমা দেওয়ার পর আপনার সার্ভিসের বিবরণ এখানে দেখা যাবে।
            </CardDescription>
          </CardHeader>

          <CardContent>
            {savedService ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">সার্ভিস জমা দেওয়া হয়েছে</p>
                    <p className="mt-0.5 text-[11px] text-emerald-700/80">
                      এটি অ্যাডমিন অনুমোদনের অপেক্ষায় আছে।
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                    <Clock className="size-3" />
                    {APPROVAL_STATUS_LABELS.pending}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="size-3" />
                    উপলব্ধ
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-brand-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={savedService.serviceImage}
                    alt={savedService.title}
                    className="h-40 w-full object-cover"
                  />

                  <div className="bg-brand-50/30 p-4">
                    <p className="text-sm font-semibold text-foreground">
                      {savedService.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {categoryLabel(savedService.category)}
                    </p>

                    <div className="mt-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <DollarSign className="size-3.5 text-brand-500" />
                          বেস মূল্য
                        </span>
                        <span className="font-semibold text-foreground">
                          ${savedService.basePrice}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="size-3.5 text-brand-500" />
                          সময়কাল
                        </span>
                        <span className="font-semibold text-foreground">
                          {savedService.estimatedDuration}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          {savedService.serviceMode === "Shop Drop-off" ? (
                            <Store className="size-3.5 text-brand-500" />
                          ) : (
                            <Home className="size-3.5 text-brand-500" />
                          )}
                          সার্ভিসের ধরন
                        </span>
                        <span className="font-semibold text-foreground">
                          {serviceModeLabel(savedService.serviceMode)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <MapPin className="size-3.5 text-brand-500" />
                          সার্ভিস এলাকা
                        </span>
                        <span className="max-w-40 text-right font-semibold text-foreground">
                          {savedService.serviceArea}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  হাতের কাছে-এর সার্ভিস তালিকায় সংরক্ষণ করা হয়েছে। গ্রাহকদের কাছে
                  প্রকাশের আগে একজন অ্যাডমিন এটি যাচাই করতে পারেন।
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 p-6 text-center">
                <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-white text-brand-500 shadow-sm">
                  <ListChecks className="size-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  এখনো কোনো সার্ভিস জমা দেওয়া হয়নি
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  ফর্মটি পূরণ করে জমা দিলে সংরক্ষিত সার্ভিস এখানে দেখা যাবে।
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
