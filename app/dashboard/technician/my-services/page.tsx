import { Wrench } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function MyServicesPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician · My Services"
        title="My Services"
        description="This page will show and manage the services you offer."
        icon={Wrench}
      />

      <div className="mt-6">
        <EmptyState
          icon={Wrench}
          title="No services added yet"
          description="Your service listings will appear here once you add them."
        />
      </div>
    </div>
  );
}
