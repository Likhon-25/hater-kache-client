import { UsersRound } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function AdminUsersPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Users"
        title="User Management"
        description="This page will show customers, technicians, and account statuses."
        icon={UsersRound}
      />

      <div className="mt-6">
        <EmptyState
          icon={UsersRound}
          title="User list will appear here"
          description="Customer and technician accounts will be listed on this page."
        />
      </div>
    </div>
  );
}
