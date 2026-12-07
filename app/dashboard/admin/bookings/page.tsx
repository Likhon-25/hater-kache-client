import { CalendarCheck } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function AdminBookingsPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Bookings"
        title="Booking Management"
        description="This page will show and manage all customer repair bookings."
        icon={CalendarCheck}
      />

      <div className="mt-6">
        <EmptyState
          icon={CalendarCheck}
          title="Booking list will appear here"
          description="All customer bookings will be listed and managed on this page."
        />
      </div>
    </div>
  );
}
