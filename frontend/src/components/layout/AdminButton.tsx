import Link from "next/link";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "../ui/sidebar";
import { UserRoundCog } from "lucide-react";

export default function AdminButton() {
  return (
    <>
      <hr className=" border-gray-300 rounded-md border-t-2" />
      <SidebarMenu className="w-full">
        <SidebarMenuItem>
          <SidebarMenuButton asChild className="w-full">
              <Link href="/admin" className="w-full text-center px-3 py-2 rounded font-medium">
                <UserRoundCog />
                Admin
              </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  );
}
