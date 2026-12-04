import Admin from "../models/Admin.js";
import { verifyAdminToken } from "../config/jwt.js";
import { getRequestToken } from "../config/authCookie.js";

// Turns a login token into the CURRENT admin from the database, or null.
// Checking the database (not just the token's signature) is what makes
// access changes take effect immediately: a deleted admin, a changed role,
// or a password change/reset (which bumps tokenVersion) all invalidate
// tokens that were issued before.
export async function resolveAdmin(token) {
  if (!token) return null;
  let payload;
  try {
    payload = verifyAdminToken(token);
  } catch {
    return null; // bad signature / expired
  }

  const admin = await Admin.findById(payload.id).select(
    "name email role status tokenVersion",
  );
  if (!admin || admin.status !== "active") return null;
  if ((payload.tv ?? 0) !== (admin.tokenVersion ?? 0)) return null;

  // Same shape controllers have always used (req.admin.id/.role/.name),
  // but the role and name come from the database, not the token.
  return {
    id: admin._id.toString(),
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
}

// Global (index.js): if the request carries a session cookie, resolve it
// once and attach it as req.admin (null otherwise). requireAuth and
// restrictQaaVerifier both rely on this.
export async function loadSession(req, res, next) {
  try {
    req.admin = await resolveAdmin(getRequestToken(req));
    next();
  } catch (err) {
    next(err);
  }
}

// Protects admin routes.
export function requireAuth(req, res, next) {
  if (!req.admin) {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
  next();
}
