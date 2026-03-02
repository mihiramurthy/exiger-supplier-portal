import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import CustomerDropdown from "../auth/CustomerDropdown";
import ThemeButton from "./ThemeButton";
import SignOutButton from "../auth/SignOutButton";
import { Link, useLocation } from "react-router-dom";
import AdminButton from "./AdminButton";
import { useCompany } from "../context/CompanyContext";

type navItem = {
  title: string;
  url: string;
  icon: React.ReactNode;
};

type AppSidebarData = {
  navMain: navItem[];
};

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  data: AppSidebarData;
};

export function AppSidebar({ data, ...props }: AppSidebarProps) {
  const { open } = useSidebar();
  const { pathname, search } = useLocation(); // 'search' contains the current query string
  const { relationships, selectedCompanyId } = useCompany();

  // FIX: Check if the user is an ADMIN for the currently selected relationship
  const isAdmin = relationships.some(
    (rel) => rel.clientSupplierId.toString() === selectedCompanyId && rel.userRole === "ADMIN"
  );

  return (
    <>
      {/* ... trigger logic ... */}
      <Sidebar variant="floating" {...props}>
        <SidebarHeader>
          {/* ... logo logic ... */}
          <SidebarMenu>
            <SidebarMenuItem className="my-1">
              <SidebarMenuButton size="lg" asChild>
                <CustomerDropdown />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarSeparator />

        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu className="gap-2">
              {data.navMain.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className="h-full"
                    isActive={pathname === item.url}
                  >
                    {/* PERSISTENCE: Append 'search' to the URL */}
                    <Link to={`${item.url}${search}`} className="font-medium">
                      {item.icon}
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {/* Only show Admin button if they have ADMIN role for the selected supplier */}
              {isAdmin && <AdminButton isActive={pathname === "/admin"} search={search} />}
            </SidebarMenu>
          </SidebarGroup>
          {/* ... rest of sidebar ... */}
        </SidebarContent>
      </Sidebar>
    </>
  );
}
