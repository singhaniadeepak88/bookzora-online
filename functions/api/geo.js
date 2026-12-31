export async function onRequest(context) {
  const { request } = context;
  const cfCountry = request.cf?.country || request.headers.get("CF-IPCountry") || "";
  const countryCode = /^[A-Z]{2}$/.test(String(cfCountry).toUpperCase())
    ? String(cfCountry).toUpperCase()
    : null;
  const city = typeof request.cf?.city === "string" && request.cf.city.trim()
    ? request.cf.city.trim()
    : null;

  return new Response(
    JSON.stringify({ countryCode, city }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}
