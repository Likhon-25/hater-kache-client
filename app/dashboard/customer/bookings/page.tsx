import { CalendarCheck } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function CustomerBookingsPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Customer · Bookings"
        title="My Bookings"
        description="This page will show your upcoming and completed repair bookings."
        icon={CalendarCheck}
      />

      <div className="mt-6">
        <EmptyState
          icon={CalendarCheck}
          title="No bookings to show yet"
          description="Your repair bookings will appear here once the booking feature is connected."
        />
      </div>
    </div>
  );
}
