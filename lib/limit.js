// Small in-memory limiter. Enough for one PM2 process; use Redis if you ever run a cluster.
const hits = new Map();
export function limited(req, name, max, seconds) {
  const ip = req.headers.get("x-real-ip") || "local"; // set by Nginx, see deploy/nginx.conf
  const k = `${name}:${ip}`, now = Date.now();
  const list = (hits.get(k) || []).filter((t) => now - t < seconds * 1000);
  list.push(now); hits.set(k, list);
  if (hits.size > 5000) for (const [x, v] of hits) if (now - v.at(-1) > 3600e3) hits.delete(x);
  return list.length > max;
}
