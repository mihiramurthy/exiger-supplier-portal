import { Link } from "react-router-dom";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator } from "../ui/sidebar";
import { UserRoundCog } from "lucide-react";

export default function AdminButton() {
  return (
    <>
      <SidebarSeparator />
      <SidebarMenu className="w-full">
        <SidebarMenuItem>
          <SidebarMenuButton asChild className="w-full">
            <Link to="/admin" className="w-full text-center px-3 py-2 rounded font-medium">
              <UserRoundCog />
              Admin
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
