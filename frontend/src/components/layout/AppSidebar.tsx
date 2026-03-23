import * as React from "react";
import ExigerLogo from '@/components/layout/ExigerLogo';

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
  const { pathname, search } = useLocation(); // Extracted search from useLocation
  const { relationships, selectedCompanyId } = useCompany();

  const isAdmin = relationships.some(
    (rel) => rel.clientId === selectedCompanyId && rel.userRole === "ADMIN"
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
      {!open && (
        <SidebarTrigger className="fixed top-3 left-3 z-50 rounded-xl bg-background/80 backdrop-blur-sm border shadow-sm" />
      )}

      <Sidebar variant="floating" {...props}>
        <SidebarHeader>
          <div className="flex flex-row justify-between items-center w-full mb-1">
            <span className="flex items-center gap-2">
              <ExigerLogo />
              <p className="text-lg font-semibold">Supplier Portal</p>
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
                  <SidebarMenuButton
                    asChild
                    className="h-full"
                    isActive={pathname === item.url}
                  >
                    {/* Concatenated search to the url to preserve params */}
                    <Link to={`${item.url}${search}`} className="font-medium">
                      {item.icon}
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              {isAdmin && <AdminButton isActive={pathname === "/admin"} search={search} />}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="w-full flex flex-col items-center gap-2 mt-auto mb-4">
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