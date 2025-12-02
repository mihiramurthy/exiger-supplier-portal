"use client";
import * as React from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import CustomerDropdown from "../auth/CustomerDropdown";
import ThemeButton from "./ThemeButton";
import SignOutButton from "../auth/SignOutButton";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  icons,
  LayoutGrid,
  ListCheck,
  PackageSearch,
  Send,
  TriangleAlert,
} from "lucide-react";
import Image from "next/image";
<<<<<<< HEAD
import AdminButton from "./AdminButton";
=======
import { useCompany } from "../context/CompanyContext";
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013

// This is sample data.
const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutGrid />,
    },
    {
      title: "Orders",
      url: "/orders",
      icon: <PackageSearch />,
    },
    {
      title: "Risk Analysis",
      url: "/risk-analysis",
      icon: <TriangleAlert />,
    },
    {
      title: "Tasks",
      url: "/tasks",
      icon: <ListCheck />,
    },
    {
      title: "Chat",
      url: "/chat",
      icon: <Send />,
    },
  ],
};

<<<<<<< HEAD
export function AppSidebar({
  isAdmin,
  ...props
}: { isAdmin?: boolean } & React.ComponentProps<typeof Sidebar>) {
=======
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
  const { open } = useSidebar();
  const pathname = usePathname().toLowerCase().substring(1);
  const { relationships, selectedCompanyId } = useCompany();
  const isAdmin = relationships.some(
    (rel) => rel.clientId === selectedCompanyId && rel.userRole === "ADMIN"
  );

  return (
    <>
      {!open && (
        <SidebarTrigger className="fixed top-3 left-3 z-50 rounded-xl bg-background/80 backdrop-blur-sm border shadow-sm" />
      )}

      <Sidebar variant="floating" {...props}>
        <SidebarHeader>
          <div className="flex flex-row justify-between items-center w-full mb-1">
            <span className="flex items-center gap-2">
              <Image src="/favicon.png" alt="Exiger" width={20} height={20} unoptimized />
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
                  <SidebarMenuButton
                    asChild
                    className="h-full"
                    isActive={pathname === item.title.toLowerCase()}
                  >
                    <Link href={item.url} className="font-medium">
                      {item.icon}
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                  {/* {item.items?.length ? (
                    <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                      {item.items.map((item) => (
                        <SidebarMenuSubItem key={item.title}>
                          <SidebarMenuSubButton asChild isActive={item.isActive}>
                            <a href={item.url}>{item.title}</a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  ) : null} */}
                </SidebarMenuItem>
              ))}
              {isAdmin && <AdminButton />}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup className="w-full flex flex-col items-center gap-2 mt-auto mb-4">
            <div className="flex flex-row items-center justify-center gap-2">
              <ThemeButton mode="light" />
              <ThemeButton mode="dark" />
              <ThemeButton mode="system" />
            </div>
<<<<<<< HEAD
=======
            {isAdmin && (
              <SidebarMenu className="w-full px-2">
                <SidebarMenuItem>
                  <SidebarMenuButton asChild className="w-full">
                    <Link
                      href="/admin"
                      className="w-full text-center px-3 py-2 rounded bg-purple-300"
                    >
                      Admin
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            )}
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
            <SignOutButton className="w-fit" />
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </>
  );
}
