import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { DashboardSidebar } from "../components/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset className="min-h-svh min-w-0 bg-background">
        <DashboardHeader />

        <div className="relative flex-1">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,var(--color-border)_1px,transparent_0)] [background-size:26px_26px] opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
          />

          <div className="relative mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
