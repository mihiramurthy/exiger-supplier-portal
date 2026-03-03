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
import { Link, useLocation, useNavigate } from "react-router-dom";
import AdminButton from "./AdminButton";
import { useCompany } from "../context/CompanyContext";
import { useEffect } from "react";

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

  const navigate = useNavigate();

  useEffect(() => {
    // If user is no longer admin but is viewing an admin route, redirect to the dashboard
    if (!isAdmin && pathname.startsWith("/admin")) {
      navigate(`/dashboard${search}`, { replace: true });
    }
  }, [isAdmin, pathname, search, navigate]);

  console.log(isAdmin);

  return (
    <>
      {!open && (
        <SidebarTrigger className="fixed top-3 left-3 z-50 rounded-xl bg-background/80 backdrop-blur-sm border shadow-sm" />
      )}
      <Sidebar variant="floating" {...props}>
        <SidebarHeader>
          <div className="flex flex-row justify-between items-center w-full mb-1">
            <span className="flex items-center gap-2">
              <img src="/favicon.png" alt="Exiger" width={20} height={20} />
              <p className="text-xs font-semibold">Supplier Portal</p>
            </span>
            <SidebarTrigger />
          </div>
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
                  <SidebarMenuButton asChild className="h-full" isActive={pathname === item.url}>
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
          <SidebarGroup className="w-full flex flex-col items-center gap-2 mt-auto mb-4">
            <div className="flex flex-row items-center justify-center gap-2">
              <ThemeButton mode="light" />
              <ThemeButton mode="dark" />
              <ThemeButton mode="system" />
            </div>
            <SignOutButton className="w-fit" />
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </>
  );
}
