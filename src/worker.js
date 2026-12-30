export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/deals") {
      const origin = (url.searchParams.get("origin") || "DEL").toUpperCase();
      const destination = (url.searchParams.get("destination") || "DXB").toUpperCase();
      const currency = (url.searchParams.get("currency") || "INR").toUpperCase();

      const token = env.TRAVELPAYOUTS_TOKEN;
      const marker = env.TRAVELPAYOUTS_MARKER || "";

      if (!token) {
        return new Response(
          JSON.stringify({
            error: "TRAVELPAYOUTS_TOKEN abhi Worker mein set nahi hua hai."
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" }
          }
        );
      }

      const apiUrl = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&currency=${encodeURIComponent(currency)}&limit=6&sorting=price&token=${encodeURIComponent(token)}`;

      try {
        const res = await fetch(apiUrl);
        const data = await res.json();

        return new Response(
          JSON.stringify({
            marker,
            origin,
            destination,
            currency,
            data: data.data || []
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=1800"
            }
          }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ error: "Travelpayouts API se data nahi mil paya." }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" }
          }
        );
      }
    }

    if (env.ASSETS) {
      const assetResponse = await env.ASSETS.fetch(request);
      if (assetResponse.status !== 404 || url.pathname.includes(".")) {
        return assetResponse;
      }
      return env.ASSETS.fetch(new Request(new URL("/index.html", request.url), request));
    }

    return new Response("Assets binding missing", { status: 500 });
  }
};
