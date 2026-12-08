"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  Camera,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { authClient, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type ProfileUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
  phone?: string | null;
  area?: string | null;
  address?: string | null;
  bio?: string | null;
};

const roleLabels: Record<string, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

export default function ProfilePage() {
  const { data: session, isPending, refetch } = useSession();
  const user = session?.user as ProfileUser | undefined;

  // All hooks must run unconditionally on every render.
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const initializedEmailRef = useRef<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [bio, setBio] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Populate form values once when the user session finishes loading.
  useEffect(() => {
    if (!user?.email) return;
    if (initializedEmailRef.current === user.email) return;

    initializedEmailRef.current = user.email;
    setName(user.name || "");
    setPhone(user.phone || "");
    setArea(user.area || user.address || "");
    setBio(user.bio || "");
    setImageUrl(user.image || "");
  }, [user]);

  // Cleanup object URL on change or unmount.
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  if (isPending) {
    return <ProfileSkeleton />;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <Card className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm ring-0">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
            <UserRound className="size-6" />
          </span>
          <h1 className="mt-4 text-lg font-bold text-foreground">
            Sign in to view your profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Please sign in to manage your personal details and profile photo.
          </p>
          <div className="mt-5">
            <Link
              href="/sign-in"
              className={cn(buttonVariants(), "rounded-xl px-5 font-semibold")}
            >
              Sign In
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const roleLabel = roleLabels[user.role || "customer"] || "Customer";
  const profilePhotoSrc = imagePreview || imageUrl || user.image || undefined;
  const initials = (name || user.name || "F").trim().charAt(0).toUpperCase();

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user?.email) return;

    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    setIsSaving(true);

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadRes.json().catch(() => null);

        if (!uploadRes.ok || !uploadData || uploadData.error) {
          throw new Error(uploadData?.error || "Image upload failed.");
        }

        finalImageUrl = uploadData.url;
      }

      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        phone: phone.trim(),
        area: area.trim(),
        bio: bio.trim(),
        ...(finalImageUrl ? { image: finalImageUrl } : {}),
      });

      if (updateError) {
        throw new Error(updateError.message || "Failed to update profile.");
      }

      setImageUrl(finalImageUrl);
      setImageFile(null);
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
      }

      await refetch();
      toast.success("Profile updated successfully.");
    } catch (error) {
      console.error("Profile save error:", error);
      toast.error(
        error instanceof Error ? error.message : "Could not update profile."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="gap-0 overflow-hidden rounded-3xl border border-border bg-card py-0 shadow-sm ring-0">
        {/* Warm top cover banner */}
        <div className="relative h-28 bg-gradient-to-r from-[#F97316] via-orange-400 to-amber-300 px-6 pt-5 sm:h-32 sm:px-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-12 size-44 rounded-full bg-white/20 blur-2xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-10 left-1/3 size-36 rounded-full bg-amber-100/25 blur-2xl"
          />

          <div className="relative flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <UserRound className="size-3.5" />
              Profile Settings
            </span>
            <Badge className="border-0 bg-white/90 px-3 py-1 text-xs font-semibold text-foreground shadow-xs hover:bg-white">
              {roleLabel}
            </Badge>
          </div>
        </div>

        {/* Overlapping profile identity header */}
        <div className="px-6 pb-6 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="relative -mt-12 w-fit sm:-mt-14">
                <Avatar className="size-24 border-4 border-card bg-accent shadow-md sm:size-28">
                  <AvatarImage
                    src={profilePhotoSrc}
                    alt={name || user.name || "Profile photo"}
                  />
                  <AvatarFallback className="bg-accent text-2xl font-bold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSaving}
                  aria-label="Change profile photo"
                  className="absolute bottom-1 right-1 flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  <Camera className="size-4" />
                </button>
              </div>

              <div className="min-w-0 pb-1">
                <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {name.trim() || user.name || "FixMate User"}
                </h1>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={isSaving}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSaving}
                className="rounded-xl border-border bg-background/70 text-foreground hover:bg-accent"
              >
                <Camera className="size-3.5 text-primary" />
                {imagePreview ? "Choose another photo" : "Change photo"}
              </Button>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            {imagePreview
              ? "New photo selected. Click Save Changes to upload and update your profile."
              : "Supported formats: JPG, PNG, WebP (max 5MB)."}
          </p>
        </div>

        <Separator />

        {/* Form body */}
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name" className="text-sm font-medium">
                  <UserRound className="size-3.5 text-primary" />
                  Full Name
                </Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  disabled={isSaving}
                  className="h-11 rounded-xl border-border bg-background/60 px-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email" className="text-sm font-medium">
                  <Mail className="size-3.5 text-muted-foreground" />
                  Email Address
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground">
                    <Lock className="size-3" />
                    Read-only
                  </span>
                </Label>
                <Input
                  id="profile-email"
                  value={user.email || ""}
                  disabled
                  className="h-11 rounded-xl border-border bg-muted/50 px-3 text-sm text-muted-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-phone" className="text-sm font-medium">
                  <Phone className="size-3.5 text-primary" />
                  Phone Number
                </Label>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="e.g. 01712345678"
                  disabled={isSaving}
                  className="h-11 rounded-xl border-border bg-background/60 px-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-area" className="text-sm font-medium">
                  <MapPin className="size-3.5 text-primary" />
                  Area / Location
                </Label>
                <Input
                  id="profile-area"
                  value={area}
                  onChange={(event) => setArea(event.target.value)}
                  placeholder="e.g. Dhanmondi, Dhaka"
                  disabled={isSaving}
                  className="h-11 rounded-xl border-border bg-background/60 px-3 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="profile-bio" className="text-sm font-medium">
                  Bio
                </Label>
                <Textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  placeholder="Write a short bio about yourself or your repair skills..."
                  rows={3}
                  disabled={isSaving}
                  className="min-h-24 resize-none rounded-xl border-border bg-background/60 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-background/60 px-4 py-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <ShieldCheck className="size-4 text-primary" />
                Account Role: <span className="text-primary">{roleLabel}</span>
              </span>
              <span>Role and email are managed by your account and cannot be edited here.</span>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Updated details appear across your navbar and dashboard.
              </p>

              <Button
                type="submit"
                disabled={isSaving}
                className="h-11 rounded-xl px-6 text-sm font-semibold shadow-xs"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="gap-0 overflow-hidden rounded-3xl border border-border bg-card py-0 shadow-sm ring-0">
        <Skeleton className="h-28 w-full rounded-none sm:h-32" />
        <div className="px-6 pb-6 sm:px-8">
          <div className="flex items-end gap-4">
            <Skeleton className="-mt-12 size-24 rounded-full border-4 border-card sm:-mt-14 sm:size-28" />
            <div className="flex-1 space-y-2 pb-1">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
        </div>
        <Separator />
        <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-24 rounded-xl sm:col-span-2" />
        </div>
      </Card>
    </div>
  );
}
