// Vercel serverless proxy: the public CORS proxies died, and neither Rucoy host sends CORS headers.
const ALLOWED_HOSTS = ["www.rucoyonline.com", "rucoyonline.com", "rucoystatsapi.net"];

module.exports = async function handler(req, res) {
  let target;
  try {
    target = new URL(req.query.url);
  } catch {
    return res.status(400).send("Invalid url");
  }
  // Only proxy Rucoy hosts so this can't be used as an open proxy
  if (target.protocol !== "https:" || !ALLOWED_HOSTS.includes(target.hostname)) {
    return res.status(403).send("Host not allowed");
  }
  try {
    const upstream = await fetch(target, { headers: { "User-Agent": "Mozilla/5.0 RucoyNexus" } });
    const body = await upstream.text();
    res.setHeader("Content-Type", upstream.headers.get("content-type") || "text/plain");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.status(upstream.status).send(body);
  } catch (err) {
    res.status(502).send("Upstream fetch failed");
  }
}
