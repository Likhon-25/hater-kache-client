import { Inbox } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function ServiceRequestsPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician · Requests"
        title="Service Requests"
        description="This page will show new customer repair requests."
        icon={Inbox}
      />

      <div className="mt-6">
        <EmptyState
          icon={Inbox}
          title="No service requests yet"
          description="New customer requests will appear here when they are available."
        />
      </div>
    </div>
  );
}
