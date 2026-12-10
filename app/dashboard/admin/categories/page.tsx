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
        error instanceof Error ? error.message : "Could not load categories."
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
      toast.error("Please type a category name.");
      return;
    }

    setIsSaving(true);

    try {
      await createCategory(trimmed);
      toast.success(`"${trimmed}" was added.`);
      setName("");
      await loadCategories();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add the category."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Categories"
        title="Service categories"
        description="These categories appear on the home page and in the service filters. Add a new one any time — technicians can pick it right away."
        icon={Tags}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="border-orange-100">
          <CardHeader>
            <CardTitle className="text-base">Add a category</CardTitle>
            <CardDescription>
              Use a short, clear name like &quot;Solar Panel&quot; or
              &quot;CCTV&quot;.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category-name">Category name</Label>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Solar Panel"
                  maxLength={40}
                  className="border-orange-100 bg-orange-50/30 focus-visible:border-orange-300 focus-visible:ring-orange-200"
                />
              </div>

              <Button
                type="submit"
                disabled={isSaving}
                className="w-full bg-primary text-primary-foreground hover:bg-orange-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <PlusCircle className="size-4" />
                    Add category
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-orange-100">
          <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="text-base">All categories</CardTitle>
              <CardDescription>
                {isLoading
                  ? "Loading..."
                  : `${categories.length} ${
                      categories.length === 1 ? "category" : "categories"
                    }`}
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
              Refresh
            </Button>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-9 animate-pulse rounded-lg bg-orange-50"
                  />
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No categories yet. Add the first one on the left.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Badge
                    key={category._id}
                    variant="outline"
                    className="border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700"
                  >
                    {category.name}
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
