"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw, UsersRound } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-ui";
import { useSession } from "@/lib/auth-client";
import {
  getUsers,
  updateUserRole,
  type AdminUser,
  type UserRole,
} from "@/lib/actions/users";
import { cn } from "@/lib/utils";
import { DATE_LOCALE, roleLabel, translateMessage } from "@/lib/i18n";

type RoleFilter = "all" | UserRole;

const filterTabs: { id: RoleFilter; label: string }[] = [
  { id: "all", label: "সবাই" },
  { id: "customer", label: "গ্রাহক" },
  { id: "technician", label: "টেকনিশিয়ান" },
  { id: "admin", label: "অ্যাডমিন" },
];

function formatJoined(value?: string) {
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

function initialOf(user: AdminUser) {
  const source = user.name?.trim() || user.email || "?";
  const words = source.split(/\s+/).filter(Boolean);

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const adminEmail = session?.user?.email || "";

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState<RoleFilter>("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      // Wait one microtask so state updates happen after the effect body.
      await Promise.resolve();

      if (cancelled) return;

      try {
        const data = await getUsers();
        if (!cancelled) {
          setUsers(data);
          setHasError(false);
        }
      } catch (error) {
        if (!cancelled) {
          setHasError(true);
          toast.error(
            translateMessage(
              error instanceof Error ? error.message : undefined,
              "ব্যবহারকারীদের তালিকা লোড করা যায়নি।"
            )
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setHasError(false);
    setReloadKey((current) => current + 1);
  }

  async function handleRoleChange(user: AdminUser, nextRole: UserRole) {
    if (nextRole === user.role || savingId) return;

    const previousRole = user.role;
    setSavingId(user._id);

    // Update the row immediately, then save the role to MongoDB.
    setUsers((current) =>
      current.map((item) =>
        item._id === user._id ? { ...item, role: nextRole } : item
      )
    );

    try {
      await updateUserRole(user._id, nextRole);
      toast.success(
        `${user.name || user.email}-এর রোল আপডেট হয়েছে — এখন ${roleLabel(nextRole)}।`
      );
    } catch (error) {
      setUsers((current) =>
        current.map((item) =>
          item._id === user._id ? { ...item, role: previousRole } : item
        )
      );
      toast.error(
        translateMessage(
          error instanceof Error ? error.message : undefined,
          "রোল আপডেট করা যায়নি।"
        )
      );
    } finally {
      setSavingId(null);
    }
  }

  function countFor(tabId: RoleFilter) {
    if (tabId === "all") return users.length;
    return users.filter((user) => (user.role || "customer") === tabId).length;
  }

  const visibleUsers = users.filter((user) =>
    filter === "all" ? true : (user.role || "customer") === filter
  );

  const activeTab = filterTabs.find((tab) => tab.id === filter) ?? filterTabs[0];

  return (
    <div>
      <DashboardPageHeader
        eyebrow="অ্যাডমিন · ব্যবহারকারী"
        title="ব্যবহারকারী পরিচালনা করুন"
        description="ব্যবহারকারীর রোল পরিবর্তন করুন। এখানে নিজের রোল পরিবর্তন করা যায় না।"
        icon={UsersRound}
      />

      <div className="mt-6 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

      <div className="mt-4 overflow-hidden rounded-2xl border border-brand-100 bg-card shadow-sm">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="border-brand-100 bg-brand-50/50 hover:bg-brand-50/50">
              <TableHead className="pl-5 sm:pl-6">ব্যবহারকারী</TableHead>
              <TableHead>ইমেইল</TableHead>
              <TableHead>এলাকা</TableHead>
              <TableHead>যোগদানের তারিখ</TableHead>
              <TableHead className="pr-5 sm:pr-6">রোল</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-brand-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    ব্যবহারকারী লোড হচ্ছে...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    ব্যবহারকারীদের তালিকা লোড করা যায়নি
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
            ) : visibleUsers.length === 0 ? (
              <TableRow className="border-brand-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    {filter === "all"
                      ? "কোনো ব্যবহারকারী পাওয়া যায়নি"
                      : `কোনো ${activeTab.label} পাওয়া যায়নি`}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    এই রোলের ব্যবহারকারীরা এখানে দেখা যাবে।
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              visibleUsers.map((user) => {
                const isSelf = Boolean(adminEmail) && user.email === adminEmail;
                const role = user.role || "customer";
                const isSaving = savingId === user._id;

                return (
                  <TableRow
                    key={user._id}
                    className="border-brand-100 hover:bg-brand-50/40"
                  >
                    <TableCell className="py-3 pl-5 sm:pl-6">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.image}
                            alt={user.name || user.email}
                            className="size-9 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                            {initialOf(user)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            <span className="truncate">
                              {user.name || "নামহীন ব্যবহারকারী"}
                            </span>
                            {isSelf ? (
                              <span className="shrink-0 text-[11px] font-normal text-muted-foreground">
                                (আপনি)
                              </span>
                            ) : null}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                      {user.email}
                    </TableCell>

                    <TableCell className="max-w-[180px] truncate text-sm text-muted-foreground">
                      {user.area || "—"}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatJoined(user.createdAt)}
                    </TableCell>

                    <TableCell className="pr-5 sm:pr-6">
                      <div className="flex items-center gap-2">
                        <Select
                          value={role}
                          disabled={isSelf || savingId !== null}
                          onChange={(event) =>
                            handleRoleChange(
                              user,
                              event.target.value as UserRole
                            )
                          }
                          aria-label={`${user.name || user.email}-এর রোল`}
                          className="h-9 w-36 rounded-xl border-brand-200 bg-white text-sm"
                        >
                          <option value="customer">গ্রাহক</option>
                          <option value="technician">টেকনিশিয়ান</option>
                          <option value="admin">অ্যাডমিন</option>
                        </Select>
                        {isSaving ? (
                          <Loader2 className="size-4 animate-spin text-brand-500" />
                        ) : null}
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
        {visibleUsers.length} জন ব্যবহারকারী দেখানো হচ্ছে · রোল পরিবর্তন সঙ্গে
        সঙ্গে ডেটাবেসে সংরক্ষিত হয়।
      </p>
    </div>
  );
}
