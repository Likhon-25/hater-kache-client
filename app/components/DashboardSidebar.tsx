"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  ChevronLeft,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ReceiptText,
  Tags,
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
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type DashboardRole = "customer" | "technician" | "admin";

type MenuItem = {
  name: string;
  url: string;
  icon: LucideIcon;
};

const menuItemsByRole: Record<DashboardRole, MenuItem[]> = {
  customer: [
    { name: "ড্যাশবোর্ড", url: "/dashboard/customer", icon: LayoutDashboard },
    {
      name: "আমার বুকিং",
      url: "/dashboard/customer/bookings",
      icon: CalendarCheck,
    },
    { name: "পেমেন্টসমূহ", url: "/dashboard/customer/payments", icon: CreditCard },
    { name: "প্রোফাইল আপডেট", url: "/dashboard", icon: UserRound },
  ],
  technician: [
    {
      name: "ড্যাশবোর্ড",
      url: "/dashboard/technician",
      icon: LayoutDashboard,
    },
    {
      name: "সার্ভিস যোগ করুন",
      url: "/dashboard/technician/add-service",
      icon: PlusCircle,
    },
    {
      name: "আমার সার্ভিসসমূহ",
      url: "/dashboard/technician/my-services",
      icon: Wrench,
    },
    {
      name: "সার্ভিস রিকোয়েস্ট",
      url: "/dashboard/technician/requests",
      icon: Inbox,
    },
    { name: "প্রোফাইল আপডেট", url: "/dashboard", icon: UserRound },
  ],
  admin: [
    { name: "ড্যাশবোর্ড", url: "/dashboard/admin", icon: LayoutDashboard },
    { name: "ব্যবহারকারী ব্যবস্থাপনা", url: "/dashboard/admin/users", icon: UsersRound },
    { name: "সার্ভিস ব্যবস্থাপনা", url: "/dashboard/admin/services", icon: Wrench },
    { name: "ক্যাটাগরি", url: "/dashboard/admin/categories", icon: Tags },
    {
      name: "বুকিং ব্যবস্থাপনা",
      url: "/dashboard/admin/bookings",
      icon: CalendarCheck,
    },
    {
      name: "লেনদেন",
      url: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
    { name: "প্রোফাইল আপডেট", url: "/dashboard", icon: UserRound },
  ],
};

const roleLabels: Record<DashboardRole, string> = {
  customer: "গ্রাহক",
  technician: "টেকনিশিয়ান",
  admin: "অ্যাডমিন",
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

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="px-3 pb-2 pt-4">
        <Link
          href="/"
          aria-label="হাতের কাছে হোমপেজে ফিরে যান"
          className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Wrench className="size-4" />
          </span>
          <span className="min-w-0 group-data-[collapsible=icon]:hidden">
            <span className="block text-base font-bold tracking-tight text-foreground">
              হাতের কাছে
            </span>
            <span className="block text-[11px] font-medium text-muted-foreground">
              {roleLabels[role]} প্যানেল
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 pt-2">
        <SidebarGroup className="p-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItemsByRole[role].map((items) => (
                <SidebarMenuItem key={items.name}>
                  <SidebarMenuButton
                    render={<Link href={items.url} title={items.name} />}
                    isActive={pathname === items.url}
                    tooltip={items.name}
                    className={cn(
                      "relative h-10 rounded-xl px-3 text-sm font-medium text-foreground/75 transition-colors",
                      "hover:bg-accent/60 hover:text-foreground",
                      "data-active:bg-accent data-active:font-semibold data-active:text-foreground",
                      "data-active:before:absolute data-active:before:left-0 data-active:before:top-2 data-active:before:bottom-2 data-active:before:w-1 data-active:before:rounded-r-full data-active:before:bg-primary",
                      "group-data-[collapsible=icon]:before:hidden"
                    )}
                  >
                    <items.icon className="size-4 shrink-0" />
                    <span>{items.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border px-2 py-3">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" title="সাইটে ফিরে যান" />}
              tooltip="সাইটে ফিরে যান"
              className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            >
              <ChevronLeft className="size-4 shrink-0" />
              <span>সাইটে ফিরে যান</span>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            {user ? (
              <SidebarMenuButton
                type="button"
                onClick={handleSignOut}
                tooltip="সাইন আউট"
                className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >
                <LogOut className="size-4 shrink-0" />
                <span>সাইন আউট</span>
              </SidebarMenuButton>
            ) : (
              <SidebarMenuButton
                render={<Link href="/sign-in" title="সাইন ইন" />}
                tooltip="সাইন ইন"
                className="h-9 rounded-xl px-3 text-sm font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >
                <UserRound className="size-4 shrink-0" />
                <span>সাইন ইন</span>
              </SidebarMenuButton>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
