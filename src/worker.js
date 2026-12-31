const SUPPORTED_CURRENCIES = new Set([
  "INR",
  "NPR",
  "PKR",
  "QAR",
  "USD",
  "AED",
  "EUR",
  "GBP",
  "SAR",
  "CAD",
  "AUD",
  "SGD",
  "THB",
  "JPY",
]);

function normalizeCurrency(raw) {
  const code = String(raw || "").trim().toUpperCase();
  return SUPPORTED_CURRENCIES.has(code) ? code : "INR";
}

function normalizeAirportCode(raw, fallback) {
  const code = String(raw || "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : fallback;
}

function normalizeMonth(raw) {
  const value = String(raw || "").trim();
  if (/^\d{4}-\d{2}$/.test(value)) return value;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Existing /api/deals endpoint
    if (url.pathname === "/api/deals") {
      const origin = normalizeAirportCode(url.searchParams.get("origin"), "DEL");
      const destination = normalizeAirportCode(url.searchParams.get("destination"), "DXB");
      const currency = normalizeCurrency(url.searchParams.get("currency"));

      const token = env.TRAVELPAYOUTS_TOKEN;
      const marker = env.TRAVELPAYOUTS_MARKER || "";

      if (!token) {
        return new Response(
          JSON.stringify({
            error: "TRAVELPAYOUTS_TOKEN abhi Worker mein set nahi hua hai.",
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          }
        );
      }

      const apiUrl =
        `https://api.travelpayouts.com/aviasales/v3/prices_for_dates` +
        `?origin=${encodeURIComponent(origin)}` +
        `&destination=${encodeURIComponent(destination)}` +
        `&currency=${encodeURIComponent(currency)}` +
        `&limit=6&sorting=price&token=${encodeURIComponent(token)}`;

      try {
        const res = await fetch(apiUrl, {
          headers: { Accept: "application/json" },
        });

        if (!res.ok) {
          return new Response(
            JSON.stringify({
              error: "Travelpayouts API ne valid response nahi diya.",
              status: res.status,
              currency,
            }),
            {
              status: 502,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
              },
            }
          );
        }

        const payload = await res.json();
        const rawItems = Array.isArray(payload?.data) ? payload.data : [];

        const strictDeals = rawItems
          .filter((item) => {
            const itemCurrency = String(item?.currency || currency).trim().toUpperCase();
            return itemCurrency === currency;
          })
          .map((item) => ({
            ...item,
            currency,
          }));

        return new Response(
          JSON.stringify({
            marker,
            origin,
            destination,
            currency,
            data: strictDeals,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, max-age=1800",
              "Vary": "Accept-Encoding",
            },
          }
        );
      } catch {
        return new Response(
          JSON.stringify({
            error: "Travelpayouts API se data nahi mil paya.",
            currency,
          }),
          {
            status: 502,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          }
        );
      }
    }

    // 2. New /api/calendar endpoint for Green/Orange/Red price calendar
    if (url.pathname === "/api/calendar") {
      const origin = normalizeAirportCode(url.searchParams.get("origin"), "DEL");
      const destination = normalizeAirportCode(url.searchParams.get("destination"), "DXB");
      const currency = normalizeCurrency(url.searchParams.get("currency"));
      const month = normalizeMonth(url.searchParams.get("month"));

      const token = env.TRAVELPAYOUTS_TOKEN;
      if (!token) {
        return new Response(
          JSON.stringify({
            error: "TRAVELPAYOUTS_TOKEN abhi Worker mein set nahi hua hai.",
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          }
        );
      }

      const apiUrl =
        `https://api.travelpayouts.com/aviasales/v3/grouped_prices` +
        `?origin=${encodeURIComponent(origin)}` +
        `&destination=${encodeURIComponent(destination)}` +
        `&departure_at=${encodeURIComponent(month)}` +
        `&group_by=departure_at` +
        `&currency=${encodeURIComponent(currency)}` +
        `&token=${encodeURIComponent(token)}`;

      try {
        const res = await fetch(apiUrl, {
          headers: { Accept: "application/json" },
        });

        if (!res.ok) {
          return new Response(
            JSON.stringify({
              origin,
              destination,
              currency,
              month,
              prices: {},
            }),
            {
              status: 200,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store",
              },
            }
          );
        }

        const payload = await res.json();
        const rawMap = payload?.data && typeof payload.data === "object" ? payload.data : {};
        const prices = {};

        for (const [dateKey, entry] of Object.entries(rawMap)) {
          const price = Number(entry?.price);
          if (!Number.isFinite(price) || price <= 0) continue;
          const isoDate = String(dateKey).slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
            prices[isoDate] = Math.round(price);
          }
        }

        return new Response(
          JSON.stringify({
            origin,
            destination,
            currency,
            month,
            prices,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "public, max-age=1800",
              "Vary": "Accept-Encoding",
            },
          }
        );
      } catch {
        return new Response(
          JSON.stringify({
            origin,
            destination,
            currency,
            month,
            prices: {},
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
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
  },
};
