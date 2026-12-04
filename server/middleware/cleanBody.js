import { sanitizeHtml } from "../utils/sanitizeHtml.js";

// Fields the database manages itself — a client must never set these.
const SERVER_MANAGED_FIELDS = ["_id", "__v", "createdAt", "updatedAt"];

function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

// Recursively removes keys starting with "$" (MongoDB operators such as
// $set, $unset, $where, $gt). Controllers pass req.body straight into
// create/update calls, and an update body like { "$unset": { title: 1 } }
// would otherwise be executed as an operator instead of stored as data.
function stripOperators(value) {
  if (Array.isArray(value)) return value.map(stripOperators);
  if (!isPlainObject(value)) return value;
  const out = {};
  for (const [key, val] of Object.entries(value)) {
    if (key.startsWith("$")) continue;
    out[key] = stripOperators(val);
  }
  return out;
}

// Global middleware (index.js): applied to every request body.
export function stripUnsafeBodyKeys(req, res, next) {
  if (isPlainObject(req.body)) {
    const cleaned = stripOperators(req.body);
    for (const field of SERVER_MANAGED_FIELDS) delete cleaned[field];
    req.body = cleaned;
  }
  next();
}

// Per-route: drop fields that exist on the schema but must not be set
// through this endpoint (e.g. a contact form submitter setting isRead, or a
// QAA edit setting status to "verified" without going through /verify).
export function omitFields(...fields) {
  return (req, res, next) => {
    if (isPlainObject(req.body)) {
      for (const field of fields) delete req.body[field];
    }
    next();
  };
}

// Per-route: whitelist — keep only these top-level fields.
export function pickFields(...fields) {
  return (req, res, next) => {
    if (isPlainObject(req.body)) {
      const picked = {};
      for (const field of fields) {
        if (field in req.body) picked[field] = req.body[field];
      }
      req.body = picked;
    }
    next();
  };
}

// Per-route: run DOMPurify over rich-text HTML fields before they're saved.
export function sanitizeHtmlFields(...fields) {
  return (req, res, next) => {
    if (isPlainObject(req.body)) {
      for (const field of fields) {
        if (typeof req.body[field] === "string") {
          req.body[field] = sanitizeHtml(req.body[field]);
        }
      }
    }
    next();
  };
}
