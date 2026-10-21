import cookies from "js-cookie";
import {
  clearVerifiedUser,
  getVerifiedUser,
  loadVerifiedSession,
} from "./sessionStore";

const cookieFlags = {
  path: "/",
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
};

export async function clearSession() {
  if (typeof window !== "undefined") {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // The readable cookie is still removed below.
    }
  }
  cookies.remove("token", cookieFlags);
  cookies.remove("user", cookieFlags);
  clearVerifiedUser();
}

export const removeToken = () => cookies.remove("token", cookieFlags);
export const removeUser = () => {
  cookies.remove("user", cookieFlags);
  clearVerifiedUser();
};

/** Token is HttpOnly — browser JS cannot read it. The proxy attaches it. */
export const getAuthToken = async () => null;

/**
 * Returns the verified session profile only.
 * Does not decode/trust the readable `user` cookie payload.
 */
export const getUser = () => getVerifiedUser();

/** Force a round-trip to /api/auth/me (HMAC-verified). */
export const refreshUserSession = (options) => loadVerifiedSession(options);
