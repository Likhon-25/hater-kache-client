"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ReceiptText,
  Sparkles,
  UserRound,
  UsersRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/roles";
import { cn } from "@/lib/utils";

type DashboardRole = "customer" | "technician" | "admin";

type MenuItem = {
  name: string;
  url: string;
  icon: LucideIcon;
};

const menuItemsByRole: Record<DashboardRole, MenuItem[]> = {
  customer: [
    { name: "Dashboard", url: "/dashboard/customer", icon: LayoutDashboard },
    {
      name: "My Bookings",
      url: "/dashboard/customer/bookings",
      icon: CalendarCheck,
    },
    { name: "Payments", url: "/dashboard/customer/payments", icon: CreditCard },
    { name: "Update Profile", url: "/dashboard", icon: UserRound },
  ],
  technician: [
    {
      name: "Dashboard",
      url: "/dashboard/technician",
      icon: LayoutDashboard,
    },
    {
      name: "Add Service",
      url: "/dashboard/technician/add-service",
      icon: PlusCircle,
    },
    {
      name: "My Services",
      url: "/dashboard/technician/my-services",
      icon: Wrench,
    },
    {
      name: "Service Requests",
      url: "/dashboard/technician/requests",
      icon: Inbox,
    },
    { name: "Update Profile", url: "/dashboard", icon: UserRound },
  ],
  admin: [
    { name: "Dashboard", url: "/dashboard/admin", icon: LayoutDashboard },
    { name: "User Management", url: "/dashboard/admin/users", icon: UsersRound },
    { name: "Service Management", url: "/dashboard/admin/services", icon: Wrench },
    {
      name: "Booking Management",
      url: "/dashboard/admin/bookings",
      icon: CalendarCheck,
    },
    {
      name: "Transactions",
      url: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
    { name: "Update Profile", url: "/dashboard", icon: UserRound },
  ],
};

const roleLabels: Record<DashboardRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Admin",
};

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  // If the session is still loading, the customer menu is a safe fallback.
  const sessionRole = session?.user?.role;
  let role: DashboardRole = "customer";
  if (sessionRole === "technician") role = "technician";
  if (sessionRole === "admin") role = "admin";

  const user = session?.user;
  const dashboardPath = getDashboardPath(role);
  const firstName = user?.name?.split(" ")[0] || "FixMate member";

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-orange-100">
      <SidebarHeader className="gap-3 p-3">
        <Link
          href={dashboardPath}
          className="flex items-center gap-2.5 rounded-xl px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-md shadow-orange-200">
            <Wrench className="size-5" />
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block text-lg font-bold tracking-tight text-foreground">
              FixMate
            </span>
            <span className="block text-[11px] font-medium text-muted-foreground">
              {roleLabels[role]} workspace
            </span>
          </span>
        </Link>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 p-4 text-white shadow-lg shadow-orange-200/60 group-data-[collapsible=icon]:hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-5 -top-8 size-24 rounded-full bg-white/20 blur-xl"
          />
          <Sparkles className="size-4 text-white/85" />
          <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-white/75">
            Welcome back
          </p>
          <p className="mt-1 truncate text-sm font-semibold">{firstName}</p>
          <p className="mt-1 text-[11px] text-white/80">
            {roleLabels[role]} dashboard
          </p>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-1">
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItemsByRole[role].map((items) => (
                <SidebarMenuItem key={items.name}>
                  <SidebarMenuButton
                    render={<Link href={items.url} title={items.name} />}
                    isActive={pathname === items.url}
                    className={cn(
                      "h-11 rounded-xl px-2.5 text-[13px] font-medium text-stone-600",
                      "hover:bg-orange-50 hover:text-orange-700",
                      "data-active:bg-gradient-to-r data-active:from-orange-500 data-active:to-amber-400",
                      "data-active:text-white data-active:shadow-md data-active:shadow-orange-200"
                    )}
                  >
                    <items.icon className="size-4" />
                    <span>{items.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-orange-100 p-3">
        <div className="flex items-center gap-2.5 rounded-2xl border border-orange-100 bg-white p-2.5 shadow-sm">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700">
            {user?.name?.charAt(0).toUpperCase() || "F"}
          </span>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-xs font-semibold text-foreground">
              {user?.name || "Guest user"}
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              {user?.email || "Sign in to personalise"}
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-orange-50 hover:text-orange-600"
            >
              <LogOut className="size-4" />
            </button>
          ) : (
            <Link
              href="/sign-in"
              aria-label="Sign in"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-orange-50 hover:text-orange-600"
            >
              <UserRound className="size-4" />
            </Link>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
