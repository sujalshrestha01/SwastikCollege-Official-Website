import { verifyAdminToken } from "../config/jwt.js";
import { getRequestToken } from "../config/authCookie.js";

// Protects admin routes. The session token comes from the httpOnly cookie
// set at login (see config/authCookie.js) — never from JavaScript.
export function requireAuth(req, res, next) {
  const token = getRequestToken(req);

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const payload = verifyAdminToken(token);
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}
