import { redirect } from "next/navigation";

export default async function GroupRedirectPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;

  redirect(`/settings/groups/${groupId}`);
}
