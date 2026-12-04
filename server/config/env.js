// Deployed vs local development. Render sets RENDER=true automatically; on
// any other host (e.g. the college's own server) set NODE_ENV=production.
export function isProduction() {
  return (
    process.env.NODE_ENV === "production" || process.env.RENDER === "true"
  );
}

// How many reverse proxies sit in front of this server. Needed so req.ip is
// the visitor's real IP instead of the proxy's — otherwise every visitor
// shares ONE rate-limit bucket. Render has one proxy in front (default 1
// there); a college server behind e.g. Nginx should set TRUST_PROXY=1;
// a server with no proxy in front should leave it unset (0).
export function trustProxyHops() {
  if (process.env.TRUST_PROXY !== undefined) {
    const hops = Number(process.env.TRUST_PROXY);
    return Number.isInteger(hops) && hops >= 0 ? hops : 0;
  }
  return process.env.RENDER === "true" ? 1 : 0;
}
