import { parseCookie } from "cookie";

// The admin session token lives ONLY in this httpOnly cookie. JavaScript in
// the browser can never read it, so even if an XSS bug slipped through, the
// attacker could not steal the session and reuse it elsewhere.
export const AUTH_COOKIE = "swastik_admin_session";
const MAX_AGE_MS = 12 * 60 * 60 * 1000; // matches the JWT's 12h expiry

// Deployed (HTTPS) vs local development (plain http://localhost).
// Render sets RENDER=true automatically; set COOKIE_SECURE=true on any other
// HTTPS host (e.g. the college's own server).
function isSecureDeployment() {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true" ||
    process.env.COOKIE_SECURE === "true"
  );
}

// Production default works whether the website and API are on DIFFERENT
// domains (Vercel site + Render API, today) or the SAME domain (e.g.
// api.swastikcollege.edu.np later):
//   - SameSite=None: sent with the site's requests to the API's domain
//   - Secure:        required by browsers for SameSite=None
//   - Partitioned:   lets browsers that block third-party cookies (Safari,
//                    Firefox, Chrome's tracking protection) still keep it,
//                    scoped only to swastikcollege.edu.np — no other site
//                    can ever send it.
// Locally (http://localhost:5173 -> http://localhost:5000 are same-site),
// a plain SameSite=Lax cookie is used since Secure needs HTTPS.
function cookieOptions() {
  if (isSecureDeployment()) {
    return {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      partitioned: true,
      path: "/",
    };
  }
  return { httpOnly: true, secure: false, sameSite: "lax", path: "/" };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions(), maxAge: MAX_AGE_MS });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
}

// Express request (cookie-parser has populated req.cookies).
export function getRequestToken(req) {
  return req.cookies?.[AUTH_COOKIE] || null;
}

// Socket.io handshake — read the same cookie from the raw Cookie header.
export function getHandshakeToken(handshake) {
  const header = handshake.headers?.cookie;
  if (!header) return null;
  return parseCookie(header)[AUTH_COOKIE] || null;
}

// CSRF protection. Because the cookie is sent automatically, another website
// could try to make a visitor's browser submit a request to the API. Every
// state-changing request must therefore carry this custom header: browsers
// only allow a custom header cross-origin after a CORS preflight, and CORS
// only approves the college's own website (CLIENT_URL) — so a request
// forged from anywhere else is rejected here.
export const CSRF_HEADER = "x-requested-with";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function requireCsrfHeader(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  if (req.get(CSRF_HEADER) !== "XMLHttpRequest") {
    return res.status(403).json({ message: "Missing request header" });
  }
  next();
}
