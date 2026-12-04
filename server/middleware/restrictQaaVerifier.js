// A qaaVerifier account (see server/models/Admin.js) must only ever be able
// to reach QAA endpoints (to view/verify documents) and the shared auth
// endpoints (login, /me, change-password, logout). Every other API route is
// blocked here, at one single choke point, applied globally in index.js —
// rather than relying on every individual route file remembering to check
// the role, which is exactly the kind of thing that quietly regresses later
// when someone adds a new route.
//
// Runs after loadSession (middleware/auth.js), so req.admin is the current
// admin from the database — the role checked here is the live role, not
// whatever role was written into an older login token.
const ALLOWED_PREFIXES = ["/api/auth", "/api/qaa"];

export function restrictQaaVerifier(req, res, next) {
  if (req.admin?.role === "qaaVerifier") {
    const allowed = ALLOWED_PREFIXES.some((prefix) =>
      req.path.startsWith(prefix),
    );
    if (!allowed) {
      return res.status(403).json({
        message: "This account only has access to QAA verification.",
      });
    }
  }
  next();
}
