"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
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
import { useSession } from "@/lib/auth-client";

type SavedService = {
  id: string;
  title: string;
  category: string;
  description: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: string;
  serviceArea: string;
  serviceImage: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending";
  isAvailable: true;
  createdAt: string;
};

const STORAGE_KEY = "fixmate-services";

const categories = [
  "Air Conditioner",
  "Refrigerator",
  "Washing Machine",
  "Kitchen Appliance",
  "Electrical",
  "Plumbing",
  "Other",
];

const fieldClass =
  "h-11 rounded-xl border-orange-100 bg-orange-50/30 text-sm focus-visible:border-orange-300 focus-visible:ring-orange-200";

export default function AddServicePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedService, setSavedService] = useState<SavedService | null>(null);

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
      toast.error("Please choose a service image.");
      return;
    }

    if (!basePrice || basePrice <= 0) {
      toast.error("Base price must be a positive number.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload the image through our server route so the ImgBB key stays private.
      const uploadFormData = new FormData();
      uploadFormData.append("image", imageFile);

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploadResult.error || "Image upload failed.");
      }

      const service: SavedService = {
        id: crypto.randomUUID(),
        title: String(formData.get("title") || ""),
        category: String(formData.get("category") || ""),
        description: String(formData.get("description") || ""),
        basePrice: basePrice,
        estimatedDuration: String(formData.get("estimatedDuration") || ""),
        serviceMode: String(formData.get("serviceMode") || ""),
        serviceArea: String(formData.get("serviceArea") || ""),
        serviceImage: uploadResult.url,
        technicianName: user?.name || "",
        technicianEmail: user?.email || "",
        approvalStatus: "pending",
        isAvailable: true,
        createdAt: new Date().toISOString(),
      };

      // Keep the saved service in this browser for now.
      // Later this can be replaced with a call to your database API.
      try {
        const existingServices = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "[]"
        );
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify([...existingServices, service])
        );
      } catch {
        // If browser storage fails, the submitted summary still works.
      }

      setSavedService(service);
      toast.success(
        "Service submitted. It is waiting for admin approval."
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
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician · Add Service"
        title="Add a service"
        description="Create a repair service for customers. New services stay pending until an admin approves them."
        icon={PlusCircle}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="rounded-3xl border border-orange-100 bg-card shadow-sm ring-0">
          <CardHeader className="border-b border-orange-100 pb-4">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex size-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                <Wrench className="size-4" />
              </span>
              Service details
            </CardTitle>
            <CardDescription>
              Fill in the form below. All fields are required.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="rounded-2xl border border-orange-100 bg-orange-50/40 p-4">
                <p className="text-sm font-semibold text-foreground">
                  Technician
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  These details come from your account.
                </p>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="technician-name">
                      <UserRound className="size-3.5 text-orange-500" />
                      Full name
                    </Label>
                    <Input
                      id="technician-name"
                      name="technicianName"
                      value={user?.name || ""}
                      placeholder={isPending ? "Loading..." : "Not signed in"}
                      readOnly
                      className={`${fieldClass} bg-white/70 text-muted-foreground`}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="technician-email">
                      <Mail className="size-3.5 text-orange-500" />
                      Email
                    </Label>
                    <Input
                      id="technician-email"
                      name="technicianEmail"
                      type="email"
                      value={user?.email || ""}
                      placeholder={isPending ? "Loading..." : "Not signed in"}
                      readOnly
                      className={`${fieldClass} bg-white/70 text-muted-foreground`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-title">Title</Label>
                <Input
                  id="service-title"
                  name="title"
                  placeholder="e.g. AC deep cleaning"
                  required
                  className={fieldClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="service-category">Category</Label>
                  <Select
                    id="service-category"
                    name="category"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-price">Base price (USD)</Label>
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
                    Estimated duration
                  </Label>
                  <Input
                    id="service-duration"
                    name="estimatedDuration"
                    placeholder="e.g. 1–2 hours"
                    required
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service-area">Service area</Label>
                  <Input
                    id="service-area"
                    name="serviceArea"
                    placeholder="e.g. Gulshan, Banani"
                    required
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Service mode</Label>
                <RadioGroup
                  name="serviceMode"
                  defaultValue="Home Visit"
                  required
                  className="grid gap-2 sm:grid-cols-2"
                >
                  {[
                    { value: "Home Visit", icon: Home },
                    { value: "Shop Drop-off", icon: Store },
                  ].map((mode) => (
                    <label
                      key={mode.value}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-orange-100 bg-orange-50/30 px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-orange-50 has-[:checked]:border-orange-300 has-[:checked]:bg-orange-50"
                    >
                      <RadioGroupItem value={mode.value} />
                      <mode.icon className="size-4 text-orange-500" />
                      {mode.value}
                    </label>
                  ))}
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-description">Description</Label>
                <Textarea
                  id="service-description"
                  name="description"
                  placeholder="Describe what is included in this service."
                  required
                  className="min-h-32 rounded-xl border-orange-100 bg-orange-50/30 focus-visible:border-orange-300 focus-visible:ring-orange-200"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="service-image">
                  <ImageIcon className="size-3.5 text-orange-500" />
                  Service image
                </Label>
                <Input
                  id="service-image"
                  name="image"
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleImageChange}
                  className="h-auto cursor-pointer rounded-xl border-orange-100 bg-orange-50/30 p-2 text-sm file:mr-3 file:rounded-lg file:bg-orange-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-orange-700 hover:file:bg-orange-200 focus-visible:border-orange-300 focus-visible:ring-orange-200"
                />
                <p className="text-xs text-muted-foreground">
                  The image is uploaded to ImgBB. Maximum size: 5 MB.
                </p>

                {imagePreview ? (
                  <div className="mt-2 overflow-hidden rounded-xl border border-orange-100 bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imagePreview}
                      alt="Selected service preview"
                      className="h-44 w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 truncate px-1 text-xs text-muted-foreground">
                      {imageFile?.name}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-orange-100 pt-5">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="h-11 gap-2 rounded-xl px-5 shadow-md shadow-orange-200"
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Upload className="size-4" />
                  )}
                  {isSubmitting ? "Submitting..." : "Submit service"}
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
                  className="h-11 rounded-xl border-orange-200 bg-white px-5"
                >
                  Clear form
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit rounded-3xl border border-orange-100 bg-card shadow-sm ring-0 xl:sticky xl:top-24">
          <CardHeader>
            <CardTitle className="text-base">Submitted service</CardTitle>
            <CardDescription>
              Your service details will appear here after you submit.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {savedService ? (
              <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold">Service submitted</p>
                    <p className="mt-0.5 text-[11px] text-emerald-700/80">
                      It is waiting for admin approval.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                    <Clock className="size-3" />
                    Pending approval
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="size-3" />
                    Available
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-orange-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={savedService.serviceImage}
                    alt={savedService.title}
                    className="h-40 w-full object-cover"
                  />

                  <div className="bg-orange-50/30 p-4">
                    <p className="text-sm font-semibold text-foreground">
                      {savedService.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {savedService.category}
                    </p>

                    <div className="mt-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <DollarSign className="size-3.5 text-orange-500" />
                          Base price
                        </span>
                        <span className="font-semibold text-foreground">
                          ${savedService.basePrice}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="size-3.5 text-orange-500" />
                          Duration
                        </span>
                        <span className="font-semibold text-foreground">
                          {savedService.estimatedDuration}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          {savedService.serviceMode === "Shop Drop-off" ? (
                            <Store className="size-3.5 text-orange-500" />
                          ) : (
                            <Home className="size-3.5 text-orange-500" />
                          )}
                          Service mode
                        </span>
                        <span className="font-semibold text-foreground">
                          {savedService.serviceMode}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                          <MapPin className="size-3.5 text-orange-500" />
                          Service area
                        </span>
                        <span className="max-w-40 text-right font-semibold text-foreground">
                          {savedService.serviceArea}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Saved in this browser for now. An admin can review it before
                  it becomes visible to customers.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-6 text-center">
                <span className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm">
                  <ListChecks className="size-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No service submitted yet
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Complete the form and submit it to see the saved service
                  here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
