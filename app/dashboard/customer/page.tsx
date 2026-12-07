import {
  CalendarCheck,
  CreditCard,
  Sparkles,
  UserRound,
} from "lucide-react";

import {
  DashboardPageHeader,
  DashboardRouteCard,
} from "@/components/dashboard/dashboard-ui";

const customerRoutes = [
  {
    title: "My Bookings",
    description: "View your upcoming and completed repair bookings.",
    href: "/dashboard/customer/bookings",
    icon: CalendarCheck,
  },
  {
    title: "Payments",
    description: "Review your payment history and service invoices.",
    href: "/dashboard/customer/payments",
    icon: CreditCard,
  },
  {
    title: "Update Profile",
    description: "Manage your name, contact details, and address.",
    href: "/dashboard",
    icon: UserRound,
  },
];

export default function CustomerDashboard() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Customer dashboard"
        title="Welcome to your repair hub."
        description="A simple place to manage your bookings, payments, and profile."
        icon={Sparkles}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {customerRoutes.map((route) => (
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
