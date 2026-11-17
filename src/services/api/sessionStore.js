/**
 * In-memory session populated only from /api/auth/me (server HMAC verify).
 * Client code must not treat the readable `user` cookie as authoritative.
 */

let verifiedUser = null;
let loadPromise = null;

export function getVerifiedUser() {
  return verifiedUser;
}

export function setVerifiedUser(user) {
  verifiedUser =
    user && typeof user === "object"
      ? { ...user, isSuperAdmin: user.roleType === "SUPER" || user.isSuperAdmin === true }
      : null;
  return verifiedUser;
}

export function clearVerifiedUser() {
  verifiedUser = null;
  loadPromise = null;
}

export async function loadVerifiedSession({ force = false } = {}) {
  if (!force && verifiedUser) return verifiedUser;
  if (!force && loadPromise) return loadPromise;

  loadPromise = (async () => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        verifiedUser = null;
        return null;
      }
      const body = await res.json().catch(() => ({}));
      if (!body?.status || !body?.data) {
        verifiedUser = null;
        return null;
      }
      return setVerifiedUser(body.data);
    } catch {
      verifiedUser = null;
      return null;
    } finally {
      loadPromise = null;
    }
  })();

  return loadPromise;
}
