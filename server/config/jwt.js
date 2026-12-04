import jwt from "jsonwebtoken";

// Single source of truth for signing/verifying admin session tokens.
// There is deliberately NO fallback secret: if JWT_SECRET were missing in
// production, a hardcoded default would let anyone forge a superadmin token.
const MIN_SECRET_LENGTH = 32;
const ALGORITHM = "HS256";

// Called once at startup (index.js) so a misconfigured server refuses to
// boot instead of quietly running with a weak or missing secret.
export function assertJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be set to a random string of at least ${MIN_SECRET_LENGTH} characters. ` +
        `Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`,
    );
  }
}

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not configured");
  return value;
}

export function signAdminToken(payload, expiresIn = "12h") {
  return jwt.sign(payload, secret(), { algorithm: ALGORITHM, expiresIn });
}

export function verifyAdminToken(token) {
  return jwt.verify(token, secret(), { algorithms: [ALGORITHM] });
}
