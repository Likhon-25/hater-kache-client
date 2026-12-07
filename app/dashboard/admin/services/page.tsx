import { Wrench } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function AdminServicesPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Services"
        title="Service Management"
        description="This page will show and manage the services offered on FixMate."
        icon={Wrench}
      />

      <div className="mt-6">
        <EmptyState
          icon={Wrench}
          title="Service catalogue will appear here"
          description="All service categories and listings will be managed on this page."
        />
      </div>
    </div>
  );
}
