"use client";

import { cn } from "@/lib/utils";

import { getGroupInitials, groupAvatarToneClasses, type GroupAvatarTone } from "./groups-data";

export function GroupAvatar({
  name,
  avatarTone,
  avatarImageDataUrl,
  className,
}: {
  name: string;
  avatarTone: GroupAvatarTone;
  avatarImageDataUrl: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-sm",
        !avatarImageDataUrl && groupAvatarToneClasses[avatarTone],
        className
      )}
      style={
        avatarImageDataUrl
          ? {
              backgroundImage: `url(${avatarImageDataUrl})`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }
          : undefined
      }
    >
      {avatarImageDataUrl ? null : getGroupInitials(name)}
    </div>
  );
}
