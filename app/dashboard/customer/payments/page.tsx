import { CreditCard } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function CustomerPaymentsPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Customer · Payments"
        title="Payments"
        description="This page will show your payment history and service invoices."
        icon={CreditCard}
      />

      <div className="mt-6">
        <EmptyState
          icon={CreditCard}
          title="No payments to show yet"
          description="Your invoices and payment history will appear here once payments are connected."
        />
      </div>
    </div>
  );
}
