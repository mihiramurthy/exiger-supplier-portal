import * as React from "react";
import ExigerLogo from "@/components/layout/ExigerLogo";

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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CustomerDropdown from "../auth/CustomerDropdown";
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
  const { pathname } = useLocation();
  const { relationships, selectedCompanyId } = useCompany();

  const isAdmin = relationships.some(
    (rel) => rel.clientId === selectedCompanyId && rel.userRole === "ADMIN"
  );

  const navigate = useNavigate();

  const companySearch =
    selectedCompanyId !== "DEFAULT" ? `?supplierClientId=${selectedCompanyId}` : "";

  useEffect(() => {
    if (!isAdmin && pathname.startsWith("/admin")) {
      navigate(`/dashboard${companySearch}`, { replace: true });
    }
  }, [isAdmin, pathname, companySearch, navigate]);

  return (
    <Sidebar collapsible="icon" variant="floating" {...props}>
      <SidebarHeader>
        <div className="flex flex-row justify-between items-center w-full mb-1">
          {open && (
            <span className="flex items-center gap-2">
              <ExigerLogo />
              <p className="text-lg font-semibold">Supplier Portal</p>
            </span>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <SidebarTrigger className={`rounded-md hover:bg-primary/45 hover:text-primary-foreground ${open ? "" : "mx-auto"}`} />
            </TooltipTrigger>
            <TooltipContent side="right">
              {open ? "Close sidebar" : "Open sidebar"}
            </TooltipContent>
          </Tooltip>
        </div>

        {open && (
          <SidebarMenu>
            <SidebarMenuItem className="my-1">
              <SidebarMenuButton size="lg" asChild>
                <CustomerDropdown />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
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
                  tooltip={item.title}
                >
                  <Link to={`${item.url}${companySearch}`} className="font-medium">
                    {item.icon}
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
            {/* Uncomment when needed. Need to later switch to only Members tab in Settings page - no Admin Panel*/}
            {/* {isAdmin && <AdminButton isActive={pathname === "/admin"} search={companySearch} />} */}
          </SidebarMenu>
        </SidebarGroup>

        {open && (
          <SidebarGroup className="w-full flex flex-col items-center gap-2 mt-auto mb-4">
            <SignOutButton className="w-fit" />
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
