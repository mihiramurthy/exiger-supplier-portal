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
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import CustomerDropdown from "../auth/CustomerDropdown";
import ThemeButton from "./ThemeButton";
import SignOutButton from "../auth/SignOutButton";
import Link from "next/link";
import { usePathname } from "next/navigation";

// This is sample data.
const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "#",
    },
    {
      title: "Orders",
      url: "#",
    },
    {
      title: "Risk Analysis",
      url: "#",
      items: [
        {
          title: "Accessibility",
          url: "#",
        },
      ],
    },
    {
      title: "Tasks",
      url: "#",
    },
    {
      title: "Chat",
      url: "#",
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname().toLowerCase().substring(1);

  return (
    <Sidebar variant="floating" {...props}>
      <SidebarHeader>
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
          <SidebarMenu className="gap-1">
            {data.navMain.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  className="h-full"
                  isActive={pathname === item.title.toLowerCase()}
                >
                  <Link href={item.url} className="font-medium">
                    {item.title}
                  </Link>
                </SidebarMenuButton>
                {item.items?.length ? (
                  <SidebarMenuSub className="ml-0 border-l-0 px-1.5">
                    {/* {item.items.map((item) => (
                      <SidebarMenuSubItem key={item.title}>
                        <SidebarMenuSubButton asChild isActive={item.isActive}>
                          <a href={item.url}>{item.title}</a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))} */}
                  </SidebarMenuSub>
                ) : null}
              </SidebarMenuItem>
            ))}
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
  );
}
