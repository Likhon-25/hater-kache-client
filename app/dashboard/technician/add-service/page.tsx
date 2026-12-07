import { PlusCircle } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function AddServicePage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Technician · Add Service"
        title="Add Service"
        description="This page will contain the form for adding a new repair service."
        icon={PlusCircle}
      />

      <div className="mt-6">
        <EmptyState
          icon={PlusCircle}
          title="Service form will appear here"
          description="The add-service form can be built directly inside this route."
        />
      </div>
    </div>
  );
}
