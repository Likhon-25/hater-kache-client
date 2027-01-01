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
import { ROLE_LABELS } from "@/lib/i18n";

const pageDetails: Record<string, { section: string; title: string }> = {
  "/dashboard": { section: "অ্যাকাউন্ট", title: "প্রোফাইল আপডেট" },
  "/dashboard/customer": { section: "গ্রাহক", title: "সারসংক্ষেপ" },
  "/dashboard/customer/bookings": { section: "গ্রাহক", title: "আমার বুকিং" },
  "/dashboard/customer/payments": { section: "গ্রাহক", title: "পেমেন্টসমূহ" },
  "/dashboard/technician": { section: "টেকনিশিয়ান", title: "সারসংক্ষেপ" },
  "/dashboard/technician/add-service": {
    section: "টেকনিশিয়ান",
    title: "সার্ভিস যোগ করুন",
  },
  "/dashboard/technician/my-services": {
    section: "টেকনিশিয়ান",
    title: "আমার সার্ভিসসমূহ",
  },
  "/dashboard/technician/requests": {
    section: "টেকনিশিয়ান",
    title: "সার্ভিসের রিকোয়েস্ট",
  },
  "/dashboard/admin": { section: "অ্যাডমিন", title: "সারসংক্ষেপ" },
  "/dashboard/admin/users": { section: "অ্যাডমিন", title: "ব্যবহারকারী ব্যবস্থাপনা" },
  "/dashboard/admin/services": { section: "অ্যাডমিন", title: "সার্ভিস ব্যবস্থাপনা" },
  "/dashboard/admin/bookings": { section: "অ্যাডমিন", title: "বুকিং ব্যবস্থাপনা" },
  "/dashboard/admin/transactions": { section: "অ্যাডমিন", title: "লেনদেন" },
};

export function DashboardHeader() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const user = session?.user;
  const page = pageDetails[pathname] || {
    section: "ওয়ার্কস্পেস",
    title: "ড্যাশবোর্ড",
  };
  const roleLabel = ROLE_LABELS[user?.role || "customer"] || ROLE_LABELS.customer;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-brand-100 bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <SidebarTrigger className="text-cool-500 hover:bg-brand-50 hover:text-brand-600" />

      <div className="hidden h-5 w-px bg-brand-100 sm:block" />

      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="hidden font-medium text-muted-foreground sm:inline">
          {page.section}
        </span>
        <ChevronRight className="hidden size-3.5 text-cool-300 sm:inline" />
        <span className="truncate font-semibold text-foreground">
          {page.title}
        </span>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            openOnHover
            delay={100}
            aria-label="প্রোফাইল মেনু খুলুন"
            className="flex items-center gap-2 rounded-xl border border-brand-100 bg-white py-1.5 pl-1.5 pr-3 shadow-sm transition-colors outline-none hover:border-brand-200 hover:bg-brand-50/50 focus-visible:ring-2 focus-visible:ring-brand-300"
          >
            <Avatar size="sm">
              <AvatarImage
                src={user?.image ?? undefined}
                alt={user?.name || ""}
              />
              <AvatarFallback className="bg-brand-100 text-brand-700">
                {user?.name?.charAt(0).toUpperCase() || (
                  <UserRound className="size-3.5" />
                )}
              </AvatarFallback>
            </Avatar>
            <span className="hidden min-w-0 sm:block">
              <span className="block max-w-32 truncate text-xs font-semibold text-foreground">
                {user?.name || "অতিথি ব্যবহারকারী"}
              </span>
              <span className="block text-[10px] text-muted-foreground">
                {roleLabel}
              </span>
            </span>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-64">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.name || "অতিথি ব্যবহারকারী"}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {user?.email || "আপনার অ্যাকাউন্ট দেখতে সাইন ইন করুন"}
              </p>
              <span className="mt-2 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700">
                {roleLabel}
              </span>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/dashboard" />}>
              <UserRound />
              প্রোফাইল আপডেট
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
