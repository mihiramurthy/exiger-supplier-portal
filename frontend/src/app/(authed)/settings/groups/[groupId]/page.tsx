import GroupDetailPage from "@/components/settings/GroupDetailPage";

export default async function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;

  return <GroupDetailPage groupId={groupId} />;
}
