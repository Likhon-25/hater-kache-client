import {
  CalendarCheck,
  ReceiptText,
  ShieldCheck,
  UserRound,
  UsersRound,
  Wrench,
} from "lucide-react";

import {
  DashboardPageHeader,
  DashboardRouteCard,
} from "@/components/dashboard/dashboard-ui";

const adminRoutes = [
  {
    title: "User Management",
    description: "View customers, technicians, and account statuses.",
    href: "/dashboard/admin/users",
    icon: UsersRound,
  },
  {
    title: "Service Management",
    description: "Review and manage the services offered on FixMate.",
    href: "/dashboard/admin/services",
    icon: Wrench,
  },
  {
    title: "Booking Management",
    description: "See and manage all customer repair bookings.",
    href: "/dashboard/admin/bookings",
    icon: CalendarCheck,
  },
  {
    title: "Transactions",
    description: "Review payments, payouts, and platform transactions.",
    href: "/dashboard/admin/transactions",
    icon: ReceiptText,
  },
  {
    title: "Update Profile",
    description: "Keep your administrator profile up to date.",
    href: "/dashboard",
    icon: UserRound,
  },
];

export default function AdminDashboard() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin dashboard"
        title="Manage the FixMate marketplace."
        description="A simple control centre for users, services, bookings, and transactions."
        icon={ShieldCheck}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {adminRoutes.map((route) => (
          <DashboardRouteCard
            key={route.href}
            title={route.title}
            description={route.description}
            href={route.href}
            icon={route.icon}
          />
        ))}
      </div>
    </div>
  );
}
