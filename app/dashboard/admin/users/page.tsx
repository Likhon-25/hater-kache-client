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

type RoleFilter = "all" | UserRole;

const filterTabs: { id: RoleFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "customer", label: "Customers" },
  { id: "technician", label: "Technicians" },
  { id: "admin", label: "Admins" },
];

const roleLabels: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

function formatJoined(value?: string) {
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
            error instanceof Error ? error.message : "Could not load users."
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
      await updateUserRole(user._id, nextRole, adminEmail);
      toast.success(
        `${user.name || user.email} is now ${roleLabels[nextRole]}.`
      );
    } catch (error) {
      setUsers((current) =>
        current.map((item) =>
          item._id === user._id ? { ...item, role: previousRole } : item
        )
      );
      toast.error(
        error instanceof Error ? error.message : "Could not update the role."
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
        eyebrow="Admin · Users"
        title="Manage users"
        description="Change a user's role. Your own role cannot be changed here."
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

      <div className="mt-4 overflow-hidden rounded-2xl border border-orange-100 bg-card shadow-sm">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="border-orange-100 bg-orange-50/50 hover:bg-orange-50/50">
              <TableHead className="pl-5 sm:pl-6">User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="pr-5 sm:pr-6">Role</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-orange-500" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Loading users...
                  </p>
                </TableCell>
              </TableRow>
            ) : hasError ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Could not load users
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
            ) : visibleUsers.length === 0 ? (
              <TableRow className="border-orange-100 hover:bg-transparent">
                <TableCell colSpan={5} className="py-12 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    No {activeTab.label.toLowerCase()} found
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Users with this role will appear here.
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
                    className="border-orange-100 hover:bg-orange-50/40"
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
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                            {initialOf(user)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            <span className="truncate">
                              {user.name || "Unnamed user"}
                            </span>
                            {isSelf ? (
                              <span className="shrink-0 text-[11px] font-normal text-muted-foreground">
                                (you)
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
                          aria-label={`Role for ${user.name || user.email}`}
                          className="h-9 w-36 rounded-xl border-orange-200 bg-white text-sm"
                        >
                          <option value="customer">Customer</option>
                          <option value="technician">Technician</option>
                          <option value="admin">Admin</option>
                        </Select>
                        {isSaving ? (
                          <Loader2 className="size-4 animate-spin text-orange-500" />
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
        Showing {visibleUsers.length}{" "}
        {visibleUsers.length === 1 ? "user" : "users"} · Role changes are saved
        to the database immediately.
      </p>
    </div>
  );
}
