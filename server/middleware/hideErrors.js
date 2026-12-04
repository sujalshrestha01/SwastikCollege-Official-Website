import { isProduction } from "../config/env.js";

// Controllers respond to failures with { message, error: err.message }. The
// `message` is a friendly sentence written for the admin panel; `error` is
// raw internal text (database/library errors, field paths, model names)
// that helps an attacker map the system. The website only ever displays
// `message`, so in production `error` is logged on the server and removed
// from the response. Locally it's kept, to make debugging easy.
export function hideInternalErrorDetails(req, res, next) {
  if (!isProduction()) return next();

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    if (
      body &&
      typeof body === "object" &&
      !Array.isArray(body) &&
      "error" in body
    ) {
      const { error, ...safeBody } = body;
      console.error(
        `[${req.method} ${req.originalUrl}] ${res.statusCode}:`,
        error,
      );
      return originalJson(safeBody);
    }
    return originalJson(body);
  };
  next();
}
