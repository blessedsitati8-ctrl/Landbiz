export default async function handler(req, res) {
  const code = String((req.query && req.query.code) || "").trim().toUpperCase();
  const safeCode = code.replace(/[^A-Z0-9_-]/g, "") || "LAND";
  const U = "https://rtiqcrlufxfxxrbhxtrr.supabase.co";
  const K = "sb_publishable_4wDOMw2Q4CT84pVXtXc78g_oAQv33Vz";
  const headers = { apikey: K, "Content-Type": "application/json" };

  const proto = req.headers["x-forwarded-proto"] || "https";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "landbizke.vercel.app";
  const baseUrl = `${proto}://${host}`;
  const targetUrl = `${baseUrl}/#land-${encodeURIComponent(safeCode)}`;

  let title = `🔥 SHAMBA LINAUZWA - ${safeCode}`;
  let desc = "Gusa uone picha na maelezo yote.";
  let image = `${baseUrl}/og-default.jpg`;

  try {
    // 1) Try listings by seller_code
    let r = await fetch(`${U}/rest/v1/listings?select=*&seller_code=eq.${encodeURIComponent(safeCode)}&limit=1`, { headers });
    let rows = await r.json();
    let row = Array.isArray(rows) && rows[0] ? rows[0] : null;

    // 2) Try buyer orders (land_requests) by code
    if (!row) {
      r = await fetch(`${U}/rest/v1/land_requests?select=*&code=eq.${encodeURIComponent(safeCode)}&limit=1`, { headers });
      rows = await r.json();
      if (Array.isArray(rows) && rows[0]) {
        const b = rows[0];
        const w = String(b.wanted || "").replace(/^\[[A-Z0-9]+\]\s*/i, "");
        title = `🙋 MTEJA ANATAFUTA SHAMBA - ${b.county || "Kenya"}`;
        desc = `${w || "Mahitaji ya shamba"} • Gusa uone maelezo yote.`;
      }
    } else {
      const area = row.town || row.county || "Kenya";
      const priceTxt = row.listing_type === "swap"
        ? `Swap: ${row.swap_wanted || "Mashamba/Mali"}`
        : `KSh ${Number(row.price || 0).toLocaleString()} tu`;
      const sizeTxt = row.description ? String(row.description).split("•")[0].trim() : `${row.size || ""} Acre`.trim();
      title = `🔥 SHAMBA LINAUZWA - ${area}`;
      desc = `🌿 ${sizeTxt} - ${priceTxt} • Gusa uone picha na maelezo yote.`;
      if (row.image_url) image = row.image_url;
    }
  } catch (e) {}

  const esc = (s) => String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=120, s-maxage=300");
  res.status(200).send(`<!DOCTYPE html><html><head>
<meta charset="utf-8">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(targetUrl)}">
<script>location.replace(${JSON.stringify(targetUrl)});</script>
</head><body><a href="${esc(targetUrl)}">Fungua Landbiz</a></body></html>`);
}
