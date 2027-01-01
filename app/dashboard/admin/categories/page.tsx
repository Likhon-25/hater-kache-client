"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, PlusCircle, RefreshCw, Tags } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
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
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import {
  createCategory,
  getCategories,
  type Category,
} from "@/lib/actions/categories";
import { categoryLabel, translateMessage } from "@/lib/i18n";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");

  async function loadCategories() {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "ক্যাটাগরিসমূহ লোড করা যায়নি।"
        )
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (!cancelled) {
        await loadCategories();
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = name.trim();

    if (!trimmed) {
      toast.error("ক্যাটাগরির নাম লিখুন।");
      return;
    }

    setIsSaving(true);

    try {
      await createCategory(trimmed);
      toast.success(`"${trimmed}" যোগ করা হয়েছে।`);
      setName("");
      await loadCategories();
    } catch (error) {
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "ক্যাটাগরি যোগ করা যায়নি।"
        )
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        eyebrow="অ্যাডমিন · ক্যাটাগরি"
        title="সার্ভিসের ক্যাটাগরি"
        description="এই ক্যাটাগরিগুলো হোম পেজে এবং সার্ভিস ফিল্টারে দেখা যায়। যেকোনো সময় নতুন একটি যোগ করুন — টেকনিশিয়ানরা সঙ্গে সঙ্গে সেটি বেছে নিতে পারবেন।"
        icon={Tags}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="border-brand-100">
          <CardHeader>
            <CardTitle className="text-base">নতুন ক্যাটাগরি যোগ করুন</CardTitle>
            <CardDescription>
              ছোট ও স্পষ্ট নাম ব্যবহার করুন, যেমন &quot;সোলার প্যানেল&quot; বা
              &quot;সিসিটিভি&quot;।
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category-name">ক্যাটাগরির নাম</Label>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="যেমন: সোলার প্যানেল"
                  maxLength={40}
                  className="border-brand-100 bg-brand-50/30 focus-visible:border-brand-300 focus-visible:ring-brand-200"
                />
              </div>

              <Button
                type="submit"
                disabled={isSaving}
                className="w-full bg-primary text-primary-foreground hover:bg-brand-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    যোগ করা হচ্ছে...
                  </>
                ) : (
                  <>
                    <PlusCircle className="size-4" />
                    ক্যাটাগরি যোগ করুন
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-brand-100">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="text-base">সব ক্যাটাগরি</CardTitle>
              <CardDescription>
                {isLoading
                  ? "লোড হচ্ছে..."
                  : `${categories.length}টি ক্যাটাগরি`}
              </CardDescription>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadCategories}
              disabled={isLoading}
            >
              <RefreshCw
                className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              />
              রিফ্রেশ
            </Button>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-9 animate-pulse rounded-lg bg-brand-50"
                  />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                এখনো কোনো ক্যাটাগরি নেই। বাঁ দিকে প্রথম ক্যাটাগরিটি যোগ করুন।
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge
                    key={category._id}
                    variant="outline"
                    className="border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
                  >
                    {categoryLabel(category.name)}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
