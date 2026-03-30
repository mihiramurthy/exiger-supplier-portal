"use client";

import * as React from "react";
import { Mail, PencilLine, Save, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import { normalizeAccountRoleLabel } from "@/components/settings/role-labels";

type CurrentUser = {
  userEmail: string;
  firstName: string;
  lastName: string;
};

type AccountDetails = {
  fullName: string;
  username: string;
  email: string;
  jobTitle: string;
  role: string;
};

type NotificationPreferences = {
  dailyOverview: boolean;
  insightsDigest: boolean;
  taskUpdates: boolean;
};

const accountDetailsStorageKey = "supplier-portal-settings-account-details-v1";
const accountNotificationsStorageKey = "supplier-portal-settings-account-notifications-v1";

const defaultDetails: Omit<AccountDetails, "fullName" | "username" | "email"> = {
  jobTitle: "Product Manager",
  role: "Contributor (Create and Modify)",
};

const defaultNotificationPreferences: NotificationPreferences = {
  dailyOverview: true,
  insightsDigest: true,
  taskUpdates: false,
};

const detailRows: Array<{ label: string; key: keyof AccountDetails }> = [
  { label: "Name", key: "fullName" },
  { label: "Username", key: "username" },
  { label: "Email", key: "email" },
  { label: "Job title", key: "jobTitle" },
  { label: "Role", key: "role" },
];

const notificationRows: Array<{
  key: keyof NotificationPreferences;
  title: string;
  description: string;
}> = [
  {
    key: "dailyOverview",
    title: "Daily overview",
    description: "Get a summary of what happened each day.",
  },
  {
    key: "insightsDigest",
    title: "Insights digest",
    description: "Summary of trends in customer feedback for the past week.",
  },
  {
    key: "taskUpdates",
    title: "Task updates",
    description: "Receive updates when tasks assigned to you change status or ownership.",
  },
];

function getInitials(value: string) {
  const parts = value.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "SP";
}

function deriveFullName(currentUser: CurrentUser | null) {
  if (!currentUser) {
    return "Supplier User";
  }

  const fullName = `${currentUser.firstName} ${currentUser.lastName}`.trim();
  return fullName || "Supplier User";
}

function deriveUsername(email: string) {
  const [localPart] = email.split("@");
  return localPart || "supplier.user";
}

function parseStoredState<T>(storageKey: string) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawState = window.localStorage.getItem(storageKey);
    return rawState ? (JSON.parse(rawState) as Partial<T>) : null;
  } catch {
    return null;
  }
}

function buildAccountDetails(
  currentUser: CurrentUser | null,
  storedDetails?: Partial<AccountDetails> | null
): AccountDetails {
  const email = currentUser?.userEmail ?? storedDetails?.email ?? "suchit.gupta@suppliercorp.com";
  const fullName = storedDetails?.fullName ?? deriveFullName(currentUser);

  return {
    fullName,
    username: storedDetails?.username ?? deriveUsername(email),
    email,
    jobTitle: storedDetails?.jobTitle ?? defaultDetails.jobTitle,
    role: normalizeAccountRoleLabel(storedDetails?.role ?? defaultDetails.role),
  };
}

function persistAccountDetails(details: AccountDetails) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(accountDetailsStorageKey, JSON.stringify(details));
}

function persistNotificationPreferences(preferences: NotificationPreferences) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(accountNotificationsStorageKey, JSON.stringify(preferences));
}

export default function MyAccountSettings() {
  const [details, setDetails] = React.useState<AccountDetails>(() => buildAccountDetails(null));
  const [draftDetails, setDraftDetails] = React.useState<AccountDetails>(() =>
    buildAccountDetails(null)
  );
  const [notifications, setNotifications] = React.useState<NotificationPreferences>(() => {
    const storedPreferences = parseStoredState<NotificationPreferences>(
      accountNotificationsStorageKey
    );

    return {
      ...defaultNotificationPreferences,
      ...storedPreferences,
    };
  });
  const [isEditing, setIsEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let isActive = true;
    const storedDetails = parseStoredState<AccountDetails>(accountDetailsStorageKey);
    const storedPreferences = parseStoredState<NotificationPreferences>(
      accountNotificationsStorageKey
    );

    const initialDetails = buildAccountDetails(null, storedDetails);
    setDetails(initialDetails);
    setDraftDetails(initialDetails);

    if (storedPreferences) {
      setNotifications({
        ...defaultNotificationPreferences,
        ...storedPreferences,
      });
    }

    void fetchWithAuthClient<CurrentUser>({
      path: "/api/user/me",
      method: "GET",
    })
      .then((result) => {
        if (!isActive) {
          return;
        }

        const nextDetails = buildAccountDetails(result.ok ? result.data : null, storedDetails);
        setDetails(nextDetails);
        setDraftDetails(nextDetails);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }

        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const displayedDetails = isEditing ? draftDetails : details;
  const avatarLabel = getInitials(displayedDetails.fullName);

  const handleDraftChange = React.useCallback((key: keyof AccountDetails, value: string) => {
    setDraftDetails((currentDetails) => ({
      ...currentDetails,
      [key]: value,
    }));
  }, []);

  const handleEditStart = React.useCallback(() => {
    setDraftDetails(details);
    setIsEditing(true);
  }, [details]);

  const handleEditCancel = React.useCallback(() => {
    setDraftDetails(details);
    setIsEditing(false);
  }, [details]);

  const handleSave = React.useCallback(() => {
    const normalizedDetails: AccountDetails = {
      ...draftDetails,
      fullName: draftDetails.fullName.trim(),
      username: draftDetails.username.trim(),
      email: draftDetails.email.trim(),
      jobTitle: draftDetails.jobTitle.trim(),
      role: normalizeAccountRoleLabel(draftDetails.role),
    };

    if (!normalizedDetails.fullName) {
      toast.error("Name is required.");
      return;
    }

    if (!normalizedDetails.username) {
      toast.error("Username is required.");
      return;
    }

    if (!normalizedDetails.email || !normalizedDetails.email.includes("@")) {
      toast.error("Enter a valid email address.");
      return;
    }

    setDetails(normalizedDetails);
    setDraftDetails(normalizedDetails);
    persistAccountDetails(normalizedDetails);
    setIsEditing(false);
    toast.success("Account details updated.");
  }, [draftDetails]);

  const handleNotificationToggle = React.useCallback((key: keyof NotificationPreferences) => {
    setNotifications((currentPreferences) => {
      const nextPreferences = {
        ...currentPreferences,
        [key]: !currentPreferences[key],
      };

      persistNotificationPreferences(nextPreferences);
      return nextPreferences;
    });
  }, []);

  return (
    <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
      <header className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">My account</h2>
        <Separator />
      </header>

      <div className="space-y-10 pt-8">
        <section className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-semibold tracking-tight text-foreground">Your details</h3>
              <p className="text-sm text-muted-foreground">
                Update the profile information shown across the portal.
              </p>
            </div>

            {isEditing ? (
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={handleEditCancel}
                  className="rounded-2xl px-5 text-sm"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button onClick={handleSave} className="rounded-2xl px-5 text-sm">
                  <Save className="h-4 w-4" />
                  Save changes
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={handleEditStart}
                className="rounded-2xl px-5 text-sm"
              >
                <PencilLine className="h-4 w-4" />
                Edit details
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)] md:items-center">
                <Skeleton className="h-6 w-20" />
                <div className="flex items-center gap-5">
                  <Skeleton className="h-20 w-20 rounded-full" />
                </div>
              </div>
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)] md:items-center"
                >
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-10 w-full max-w-lg" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <DetailRow
                label="Avatar"
                value={
                  <div className="flex h-22 w-22 items-center justify-center rounded-full bg-emerald-500 text-2xl font-semibold text-white shadow-sm">
                    {avatarLabel}
                  </div>
                }
              />

              {detailRows.map((row) => (
                <DetailRow
                  key={row.key}
                  label={row.label}
                  value={
                    isEditing ? (
                      <Input
                        value={draftDetails[row.key]}
                        onChange={
                          row.key === "role"
                            ? undefined
                            : (event) => handleDraftChange(row.key, event.target.value)
                        }
                        className={
                          row.key === "role"
                            ? "h-12 max-w-xl rounded-xl text-sm cursor-not-allowed opacity-80"
                            : "h-12 max-w-xl rounded-xl text-sm"
                        }
                        type={row.key === "email" ? "email" : "text"}
                        autoComplete={
                          row.key === "fullName"
                            ? "name"
                            : row.key === "username"
                              ? "username"
                              : row.key === "email"
                                ? "email"
                                : "off"
                        }
                        readOnly={row.key === "role"}
                        aria-readonly={row.key === "role"}
                      />
                    ) : (
                      <span className="text-base text-foreground">{details[row.key]}</span>
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        <Separator />

        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold tracking-tight text-foreground">
              Notification settings
            </h3>
            <p className="text-sm text-muted-foreground">
              Customize how supplier portal activity is summarized and delivered to you.
            </p>
          </div>

          <div className="space-y-4">
            {notificationRows.map((row) => (
              <NotificationRow
                key={row.key}
                title={row.title}
                description={row.description}
                checked={notifications[row.key]}
                onToggle={() => handleNotificationToggle(row.key)}
              />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-[16rem_minmax(0,1fr)] md:items-center">
      <span className="text-[0.95rem] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
        {label}
      </span>
      <div className="min-w-0">{value}</div>
    </div>
  );
}

function NotificationRow({
  title,
  description,
  checked,
  onToggle,
}: {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex flex-col gap-5 rounded-[1.5rem] border border-border px-6 py-6 shadow-sm transition-colors sm:flex-row sm:items-center sm:justify-between dark:shadow-[0_14px_28px_rgba(2,6,23,0.28)]">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-foreground">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <h4 className="text-base font-semibold">{title}</h4>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      <button
        type="button"
        aria-pressed={checked}
        onClick={onToggle}
        className={`relative inline-flex h-11 w-22 shrink-0 items-center rounded-full transition-colors ${
          checked ? "bg-foreground" : "bg-muted"
        }`}
      >
        <span
          className={`inline-block h-9 w-9 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-12" : "translate-x-1"
          }`}
        />
        <span className="sr-only">{checked ? `Disable ${title}` : `Enable ${title}`}</span>
      </button>
    </div>
  );
}
