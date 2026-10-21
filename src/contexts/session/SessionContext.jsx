import React from "react";
import {
  clearVerifiedUser,
  getVerifiedUser,
  loadVerifiedSession,
  setVerifiedUser,
} from "@/services/api/sessionStore";

const SessionContext = React.createContext({
  user: null,
  ready: false,
  refresh: async () => null,
  clear: () => {},
});

export function SessionProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [ready, setReady] = React.useState(false);

  const refresh = React.useCallback(async () => {
    const next = await loadVerifiedSession({ force: true });
    setUser(next);
    setReady(true);
    return next;
  }, []);

  const clear = React.useCallback(() => {
    clearVerifiedUser();
    setUser(null);
    setReady(true);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = getVerifiedUser();
      if (cached) {
        if (!cancelled) {
          setUser(cached);
          setReady(true);
        }
        return;
      }
      const next = await loadVerifiedSession({ force: true });
      if (!cancelled) {
        setUser(next);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      ready,
      refresh,
      clear,
      /** @deprecated prefer refresh after login */
      hydrate: (profile) => {
        const next = setVerifiedUser(profile);
        setUser(next);
        setReady(true);
        return next;
      },
    }),
    [user, ready, refresh, clear]
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  return React.useContext(SessionContext);
}
