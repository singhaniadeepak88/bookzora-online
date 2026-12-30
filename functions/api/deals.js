export async function onRequest(context) {
  const { env, request } = context;
  const url = new URL(request.url);

  // Default: Delhi (DEL) se Dubai (DXB) ki sasti flights, INR mein
  const origin = url.searchParams.get("origin") || "DEL";
  const destination = url.searchParams.get("destination") || "DXB";
  const currency = url.searchParams.get("currency") || "INR";

  const token = env.TRAVELPAYOUTS_TOKEN;
  const marker = env.TRAVELPAYOUTS_MARKER;

  // Agar abhi tak Cloudflare mein Token save nahi hua hai to saaf message dega
  if (!token) {
    return new Response(
      JSON.stringify({
        error: "TRAVELPAYOUTS_TOKEN abhi Cloudflare mein add nahi hua hai."
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  const apiUrl = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?origin=${origin}&destination=${destination}&currency=${currency}&limit=6&sorting=price&token=${token}`;

  try {
    const res = await fetch(apiUrl);
    const data = await res.json();

    return new Response(
      JSON.stringify({
        marker: marker || "",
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
