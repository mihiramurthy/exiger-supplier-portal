import { redirect } from "next/navigation";

export default function NewTeamPage() {
  redirect("/settings/groups/new");
}
