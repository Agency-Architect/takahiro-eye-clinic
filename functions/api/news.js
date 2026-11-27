export async function onRequestGet(context) {
  const serviceDomain = context.env.MICROCMS_SERVICE_DOMAIN;
  const apiKey = context.env.MICROCMS_API_KEY;

  const errorHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  // 環境変数がまだ設定されていない場合
  if (!serviceDomain || !apiKey || !/^[a-z0-9-]+$/i.test(serviceDomain)) {
    return new Response(JSON.stringify({ error: "Service not configured" }), {
      status: 503,
      headers: errorHeaders
    });
  }

  const endpoint = `https://${serviceDomain}.microcms.io/api/v1/news?limit=5&orders=-publishedAt&fields=id,title,category,body,publishedAt,createdAt`;

  try {
    const res = await fetch(endpoint, {
      headers: { "X-MICROCMS-API-KEY": apiKey },
      signal: AbortSignal.timeout(8000)
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ error: "Upstream error" }), {
        status: 502,
        headers: errorHeaders
      });
    }

    const data = await res.json();

    return new Response(JSON.stringify({ contents: data.contents || [] }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=60",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Fetch failed" }), {
      status: 500,
      headers: errorHeaders
    });
  }
}