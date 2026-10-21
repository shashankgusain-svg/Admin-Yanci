import { readSignedUser } from "@/lib/session.mjs";

/**
 * Returns the signed session profile after HMAC verification.
 * Client permission helpers must use this — never trust an unsigned cookie decode.
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ message: "Method not allowed" });
    return;
  }

  const token = req.cookies?.token;
  const user = await readSignedUser(req.cookies?.user);

  if (!token || !user) {
    res.status(401).json({
      status: false,
      message: "You are not logged in. Please login for accessing this section.",
    });
    return;
  }

  res.status(200).json({
    status: true,
    data: {
      ...user,
      isSuperAdmin: user.roleType === "SUPER",
    },
  });
}
