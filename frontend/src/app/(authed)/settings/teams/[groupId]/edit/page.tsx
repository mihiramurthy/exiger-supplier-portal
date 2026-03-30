import { redirect } from "next/navigation";

export default async function EditGroupRedirectPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;

  redirect(`/settings/groups/${groupId}/edit`);
}
