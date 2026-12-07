import { UserRound } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function UpdateProfilePage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Account · Update Profile"
        title="Update Profile"
        description="This page will contain the form for updating your account details."
        icon={UserRound}
      />

      <div className="mt-6">
        <EmptyState
          icon={UserRound}
          title="Profile form will appear here"
          description="Your name, email, phone, and address form can be built inside this route."
        />
      </div>
    </div>
  );
}
