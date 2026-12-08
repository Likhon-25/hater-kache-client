"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, UserRound } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/lib/auth-client";

const pageDetails: Record<string, { section: string; title: string }> = {
  "/dashboard": { section: "Account", title: "Update profile" },
  "/dashboard/customer": { section: "Customer", title: "Overview" },
  "/dashboard/customer/bookings": { section: "Customer", title: "My bookings" },
  "/dashboard/customer/payments": { section: "Customer", title: "Payments" },
  "/dashboard/technician": { section: "Technician", title: "Overview" },
  "/dashboard/technician/add-service": {
    section: "Technician",
    title: "Add service",
  },
  "/dashboard/technician/my-services": {
    section: "Technician",
    title: "My services",
  },
  "/dashboard/technician/requests": {
    section: "Technician",
    title: "Service requests",
  },
  "/dashboard/admin": { section: "Admin", title: "Overview" },
  "/dashboard/admin/users": { section: "Admin", title: "User management" },
  "/dashboard/admin/services": { section: "Admin", title: "Service management" },
  "/dashboard/admin/bookings": { section: "Admin", title: "Booking management" },
  "/dashboard/admin/transactions": { section: "Admin", title: "Transactions" },
};

const roleLabels: Record<string, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

export function DashboardHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const user = session?.user;
  const page = pageDetails[pathname] || {
    section: "Workspace",
    title: "Dashboard",
  };
  const roleLabel = roleLabels[user?.role || "customer"] || "Customer";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-orange-100 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <SidebarTrigger className="text-stone-500 hover:bg-orange-50 hover:text-orange-600" />

      <div className="hidden h-5 w-px bg-orange-100 sm:block" />

      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="hidden font-medium text-muted-foreground sm:inline">
          {page.section}
        </span>
        <ChevronRight className="hidden size-3.5 text-stone-300 sm:inline" />
        <span className="truncate font-semibold text-foreground">
          {page.title}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            openOnHover
            delay={100}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-xl border border-orange-100 bg-white py-1.5 pl-1.5 pr-3 shadow-sm transition-colors outline-none hover:border-orange-200 hover:bg-orange-50/50 focus-visible:ring-2 focus-visible:ring-orange-300"
          >
            <Avatar size="sm">
              <AvatarImage
                src={user?.image ?? undefined}
                alt={user?.name || ""}
              />
              <AvatarFallback className="bg-orange-100 text-orange-700">
                {user?.name?.charAt(0).toUpperCase() || (
                  <UserRound className="size-3.5" />
                )}
              </AvatarFallback>
            </Avatar>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-32 truncate text-xs font-semibold text-foreground">
                {user?.name || "Guest user"}
              </span>
              <span className="block text-[10px] text-muted-foreground">
                {roleLabel}
              </span>
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.name || "Guest user"}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {user?.email || "Sign in to view your account"}
              </p>
              <span className="mt-2 inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-700">
                {roleLabel}
              </span>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/dashboard" />}>
              <UserRound />
              Update Profile
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
