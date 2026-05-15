import { createContext, useContext, useState, ReactNode } from "react";

export type UserProfile = {
  userEmail: string;
  firstName: string;
  lastName: string;
  username: string | null;
};

type UserProfileContextType = {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
};

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export function UserProfileProvider({
  children,
  initialProfile,
}: {
  children: ReactNode;
  initialProfile: UserProfile | null;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);

  return (
    <UserProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) throw new Error("useUserProfile must be used within a UserProfileProvider");
  return ctx;
}
