import { Link } from "react-router-dom";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator } from "../ui/sidebar";
import { UserRoundCog } from "lucide-react";

interface AdminButtonProps {
  isActive?: boolean;
  search?: string;
}

export default function AdminButton({ isActive, search = "" }: AdminButtonProps) {
  return (
    <>
      <SidebarSeparator />
      <SidebarMenu className="w-full">
        <SidebarMenuItem>
          <SidebarMenuButton asChild className="w-full h-full" isActive={isActive}>
            <Link to={`/admin${search}`} className="w-full text-center px-2 py-2 rounded font-medium">
              <UserRoundCog />
              Admin
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
