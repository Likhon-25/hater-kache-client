import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSession } from "@/lib/auth-client";

const menuItemsByRole= {
    customer: [

    ],
    technicial:[

    ],
    admin:[

    ]
}

export function DashboardSidebar() {
    const {data : session} = useSession();
    const role = session?.user?.role || "customer";
  return (
    <Sidebar>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup />
        <SidebarGroup />
        <SidebarGroup>
          <SidebarMenu>
            {/* {menuItemsByRole[role].map((items) => (
              <SidebarMenuItem key={items.name}>
                <SidebarMenuButton render={<a href={items.url} />}>
                  <items.icon />
                  <span>{items.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))} */}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}
