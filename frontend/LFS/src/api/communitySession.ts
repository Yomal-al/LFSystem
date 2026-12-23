import { useAuth } from "../auth/AuthProvider";

export function useCommunitySession() {
  const { user, loading } = useAuth();
  return {
    isLoading: loading,
    isSignedIn: user !== null,
    /** Only member accounts can publish; admins are signed in but cannot. */
    canPost: user?.role === "USER",
  };
}
