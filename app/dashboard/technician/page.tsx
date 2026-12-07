import {
  Inbox,
  LayoutDashboard,
  PlusCircle,
  UserRound,
  Wrench,
} from "lucide-react";

import {
  DashboardPageHeader,
  DashboardRouteCard,
} from "@/components/dashboard/dashboard-ui";

const technicianRoutes = [
  {
    title: "Add Service",
    description: "Create a new repair service for customers to book.",
    href: "/dashboard/technician/add-service",
    icon: PlusCircle,
  },
  {
    title: "My Services",
    description: "See and manage the services you currently offer.",
    href: "/dashboard/technician/my-services",
    icon: Wrench,
  },
  {
    title: "Service Requests",
    description: "Review new customer repair requests.",
    href: "/dashboard/technician/requests",
    icon: Inbox,
  },
  {
    title: "Update Profile",
    description: "Keep your technician profile and contact details current.",
    href: "/dashboard",
    icon: UserRound,
  },
];

export default function TechnicianDashboard() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician dashboard"
        title="Manage your repair services."
        description="A simple workspace for your services, requests, and profile."
        icon={LayoutDashboard}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {technicianRoutes.map((route) => (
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
