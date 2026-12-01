/**
 * useAuth — Clerk-backed auth hook.
 * Provides the same interface as the original Supabase-backed hook so all
 * existing consumers work without changes.
 */
import { type ReactNode, useMemo } from "react";
import { useUser, useClerk } from "@clerk/react";

interface AuthUser {
  id: string;
  email: string | undefined;
  username: string | undefined;
  firstName: string | undefined;
  user_metadata?: { full_name?: string };
}

interface AuthContextType {
  user: AuthUser | null;
  session: { user: AuthUser } | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

/** AuthProvider is a no-op — ClerkProvider is at the top of the tree in App.tsx */
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  return <>{children}</>;
};

export const useAuth = (): AuthContextType => {
  const { user, isLoaded } = useUser();
  const { signOut: clerkSignOut } = useClerk();

  const authUser = useMemo<AuthUser | null>(
    () =>
      isLoaded && user
        ? {
            id: user.id,
            email: user.primaryEmailAddress?.emailAddress,
            username: user.username ?? undefined,
            firstName: user.firstName ?? undefined,
            user_metadata: {
              full_name: user.fullName ?? undefined,
            },
          }
        : null,
    [
      isLoaded,
      user?.id,
      user?.username,
      user?.firstName,
      user?.fullName,
      user?.primaryEmailAddress?.emailAddress,
    ],
  );

  const signOut = async (): Promise<void> => {
    await clerkSignOut();
  };

  return {
    user: authUser,
    session: authUser ? { user: authUser } : null,
    loading: !isLoaded,
    signOut,
  };
};
