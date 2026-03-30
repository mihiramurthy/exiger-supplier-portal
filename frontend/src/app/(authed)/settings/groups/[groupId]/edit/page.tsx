import GroupFormPage from "@/components/settings/GroupFormPage";

export default async function EditGroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;

  return <GroupFormPage mode="edit" groupId={groupId} />;
}
