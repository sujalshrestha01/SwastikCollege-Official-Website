import { trustProxyHops } from "../config/env.js";

// Small in-memory fixed-window limiter for Socket.io events (the HTTP API
// uses express-rate-limit instead). Fine for a single server instance.
export function createLimiter({ windowMs, limit }) {
  const hits = new Map();

  // Drop expired entries so the map can't grow forever.
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref();

  // Returns true if this hit is allowed, false if over the limit.
  return function consume(key) {
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}

// The visitor's real IP for a socket, using the same trusted-proxy rule as
// Express's req.ip (see config/env.js): each trusted proxy appends the
// address it received the connection from to X-Forwarded-For, so the
// client's address is that many entries from the end.
export function socketClientIp(socket) {
  const hops = trustProxyHops();
  const forwarded = socket.handshake.headers["x-forwarded-for"];
  if (hops > 0 && typeof forwarded === "string") {
    const chain = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    const ip = chain[chain.length - hops];
    if (ip) return ip;
  }
  return socket.handshake.address;
}
