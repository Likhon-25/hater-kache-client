import { ReceiptText } from "lucide-react";

import {
  DashboardPageHeader,
  EmptyState,
} from "@/components/dashboard/dashboard-ui";

export default function AdminTransactionsPage() {
  return (
    <div>
      <DashboardPageHeader
        eyebrow="Admin · Transactions"
        title="Transactions"
        description="This page will show payments, payouts, and platform transactions."
        icon={ReceiptText}
      />

      <div className="mt-6">
        <EmptyState
          icon={ReceiptText}
          title="Transaction history will appear here"
          description="Customer payments and technician payouts will be shown on this page."
        />
      </div>
    </div>
  );
}
