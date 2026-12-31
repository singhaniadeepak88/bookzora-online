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
  "KWD",
  "BDT",
  "LKR",
  "CAD",
  "AUD",
  "SGD",
  "THB",
  "JPY",
]);

function normalizeCurrency(raw) {
  const code = String(raw || "").trim().toUpperCase();
  return SUPPORTED_CURRENCIES.has(code) ? code : "USD";
}

function normalizeAirportCode(raw) {
  const code = String(raw || "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : "";
}

function normalizeMonth(raw) {
  const value = String(raw || "").trim();
  if (/^\d{4}-\d{2}$/.test(value)) return value;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function recordPrice(pricesMap, rawDate, rawPrice, month) {
  const price = Number(rawPrice);
  if (!Number.isFinite(price) || price <= 0) return false;
  const isoDate = String(rawDate || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  if (!isoDate.startsWith(`${month}-`)) return false;
  const rounded = Math.round(price);
  if (rounded <= 0) return false;
  if (!(isoDate in pricesMap) || rounded < pricesMap[isoDate]) {
    pricesMap[isoDate] = rounded;
  }
  return true;
}

function currencyMatches(payloadCurrency, requestedCurrency) {
  if (!payloadCurrency) return true;
  return String(payloadCurrency).trim().toUpperCase() === requestedCurrency;
}

function jsonResponse(body, status = 200, cacheControl = "no-store") {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cacheControl,
  };
  if (cacheControl !== "no-store") {
    headers["Vary"] = "Accept-Encoding";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export async function onRequest(context) {
  const { env, request } = context;
  const url = new URL(request.url);

  const origin = normalizeAirportCode(url.searchParams.get("origin"));
  const destination = normalizeAirportCode(url.searchParams.get("destination"));
  const currency = normalizeCurrency(url.searchParams.get("currency"));
  const month = normalizeMonth(url.searchParams.get("month"));
  const oneWayParam = url.searchParams.get("one_way") === "false" ? "false" : "true";

  if (!origin || !destination || origin === destination) {
    return jsonResponse(
      { error: "Valid origin and destination IATA codes are required.", prices: {} },
      400,
      "no-store"
    );
  }

  const token = env.TRAVELPAYOUTS_TOKEN;
  if (!token) {
    return jsonResponse(
      {
        error: "TRAVELPAYOUTS_TOKEN abhi Cloudflare mein add nahi hua hai.",
        prices: {},
      },
      500,
      "no-store"
    );
  }

  const lowerCurrency = currency.toLowerCase();
  const prices = {};
  const sources = [];
  const marketsTried = [];
  const markets = [null, "us", "in"];
  let anyUpstreamOk = false;

  const marketParam = (mkt) => (mkt ? `&market=${encodeURIComponent(mkt)}` : "");
  const mktLabel = (mkt) => mkt || "auto";

  const tryMapEndpoint = async (apiUrl, sourceName) => {
    try {
      const res = await fetch(apiUrl, { headers: { Accept: "application/json" } });
      if (!res.ok) return;
      anyUpstreamOk = true;
      const payload = await res.json();
      if (
        payload?.success === false ||
        !currencyMatches(payload?.currency, currency) ||
        !payload?.data ||
        typeof payload.data !== "object"
      ) {
        return;
      }
      let added = 0;
      for (const [dateKey, entry] of Object.entries(payload.data)) {
        if (entry && typeof entry === "object") {
          const rawPrice = entry.price ?? entry.value;
          const rawDate = entry.departure_at || dateKey;
          if (recordPrice(prices, dateKey, rawPrice, month) || recordPrice(prices, rawDate, rawPrice, month)) {
            added += 1;
          }
        }
      }
      if (added > 0 && !sources.includes(sourceName)) sources.push(sourceName);
    } catch {
      // continue to fallback
    }
  };

  const tryDatesEndpoint = async (mkt, includeOneWay) => {
    try {
      const res = await fetch(
        `https://api.travelpayouts.com/aviasales/v3/prices_for_dates` +
          `?origin=${encodeURIComponent(origin)}` +
          `&destination=${encodeURIComponent(destination)}` +
          `&departure_at=${encodeURIComponent(month)}` +
          (includeOneWay ? `&one_way=${oneWayParam}` : "") +
          `&sorting=price&limit=30` +
          marketParam(mkt) +
          `&currency=${encodeURIComponent(lowerCurrency)}` +
          `&token=${encodeURIComponent(token)}`,
        { headers: { Accept: "application/json" } }
      );
      if (!res.ok) return;
      anyUpstreamOk = true;
      const payload = await res.json();
      const items = Array.isArray(payload?.data) ? payload.data : [];
      if (payload?.success !== false && currencyMatches(payload?.currency, currency)) {
        let added = 0;
        for (const item of items) {
          if (!item || typeof item !== "object") continue;
          if (!currencyMatches(item.currency, currency)) continue;
          if (recordPrice(prices, item.departure_at, item.price, month)) added += 1;
        }
        const tag = `prices_for_dates:${mktLabel(mkt)}${includeOneWay ? "" : ":any"}`;
        if (added > 0 && !sources.includes(tag)) sources.push(tag);
      }
    } catch {
      // ignore
    }
  };

  for (const mkt of markets) {
    marketsTried.push(mktLabel(mkt));
    await tryMapEndpoint(
      `https://api.travelpayouts.com/aviasales/v3/grouped_prices` +
        `?origin=${encodeURIComponent(origin)}` +
        `&destination=${encodeURIComponent(destination)}` +
        `&departure_at=${encodeURIComponent(month)}` +
        `&group_by=departure_at` +
        `&one_way=${oneWayParam}` +
        marketParam(mkt) +
        `&currency=${encodeURIComponent(lowerCurrency)}` +
        `&token=${encodeURIComponent(token)}`,
      `grouped_prices:${mktLabel(mkt)}`
    );

    if (Object.keys(prices).length < 15) {
      await tryDatesEndpoint(mkt, true);
    }

    if (Object.keys(prices).length < 15) {
      await tryMapEndpoint(
        `https://api.travelpayouts.com/v1/prices/calendar` +
          `?origin=${encodeURIComponent(origin)}` +
          `&destination=${encodeURIComponent(destination)}` +
          `&depart_date=${encodeURIComponent(month)}` +
          `&calendar_type=departure_date` +
          marketParam(mkt) +
          `&currency=${encodeURIComponent(lowerCurrency)}` +
          `&token=${encodeURIComponent(token)}`,
        `prices_calendar:${mktLabel(mkt)}`
      );
    }

    if (Object.keys(prices).length < 5) {
      await tryDatesEndpoint(mkt, false);
    }

    if (Object.keys(prices).length >= 15) break;
  }

  const hasPrices = Object.keys(prices).length > 0;
  const body = { origin, destination, currency, month, prices, sources, marketsTried };
  if (!hasPrices && !anyUpstreamOk) {
    body.error = "Travelpayouts calendar API did not return a valid response.";
  }

  return jsonResponse(body, 200, hasPrices ? "public, max-age=1800" : "no-store");
}
