import { Link } from "react-router-dom";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarSeparator } from "../ui/sidebar";
import { UserRoundCog } from "lucide-react";

interface AdminButtonProps {
  isActive?: boolean;
}

export default function AdminButton({ isActive }: AdminButtonProps) {
  return (
    <>
      <SidebarSeparator />
      <SidebarMenu className="w-full">
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            className="w-full h-full"
            isActive={isActive}
            tooltip="Admin"
          >
            <Link to="/admin" className="w-full text-center px-2 py-2 rounded font-medium">
              <UserRoundCog />
              <span>Admin</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
