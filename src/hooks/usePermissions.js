import React from "react";
import { canEdit } from "@/utils/helpers";
import { useSession } from "@/contexts/session/SessionContext";

/**
 * Permissions come from the verified session (/api/auth/me). Read after mount
 * so SSR/client HTML stays aligned.
 */
export function useCanEdit(permissionName) {
  const { user, ready } = useSession();
  const [allowed, setAllowed] = React.useState(false);
  React.useEffect(() => {
    if (!ready) {
      setAllowed(false);
      return;
    }
    setAllowed(canEdit(permissionName));
  }, [permissionName, ready, user]);
  return allowed;
}

export function useIsSuperAdmin() {
  const { user, ready } = useSession();
  if (!ready || !user) return false;
  return Boolean(user.isSuperAdmin || user.roleType === "SUPER");
}
