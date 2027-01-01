const SUPPORTED_CURRENCIES = new Set([
  "INR",
  "NPR",
  "PKR",
  "QAR",
  "USD",
  "AED",
  "EUR",
  "GBP",
  "CHF",
  "NOK",
  "SEK",
  "DKK",
  "ISK",
  "PLN",
  "CZK",
  "HUF",
  "RON",
  "BGN",
  "TRY",
  "ALL",
  "BAM",
  "BYN",
  "MDL",
  "MKD",
  "RSD",
  "UAH",
  "GEL",
  "AMD",
  "AZN",
  "RUB",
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

function getMarketsToTry() {
  // Omitting market lets Travelpayouts infer the best cache from origin automatically.
  // Explicit regional codes like qa/sa/kw/bd/lk can trigger empty or rejected caches,
  // so only fall back to major global caches (us, in) when the default query is sparse.
  return [null, "us", "in"];
}

function normalizeCurrency(raw) {
  const code = String(raw || "").trim().toUpperCase();
  return SUPPORTED_CURRENCIES.has(code) ? code : "USD";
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

async function fetchJsonSafe(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    return { ok: false, status: res.status, payload: null };
  }
  const payload = await res.json();
  return { ok: true, status: res.status, payload };
}

async function fetchCalendarPrices({
  origin,
  destination,
  currency,
  month,
  oneWay,
  token,
}) {
  const prices = {};
  const sources = [];
  const marketsTried = [];
  const lowerCurrency = currency.toLowerCase();
  const oneWayParam = oneWay ? "true" : "false";
  const markets = getMarketsToTry();
  let anyUpstreamOk = false;

  const marketParam = (mkt) => (mkt ? `&market=${encodeURIComponent(mkt)}` : "");
  const mktLabel = (mkt) => mkt || "auto";

  const tryGroupedPrices = async (mkt) => {
    const groupedUrl =
      `https://api.travelpayouts.com/aviasales/v3/grouped_prices` +
      `?origin=${encodeURIComponent(origin)}` +
      `&destination=${encodeURIComponent(destination)}` +
      `&departure_at=${encodeURIComponent(month)}` +
      `&group_by=departure_at` +
      `&one_way=${oneWayParam}` +
      marketParam(mkt) +
      `&currency=${encodeURIComponent(lowerCurrency)}` +
      `&token=${encodeURIComponent(token)}`;

    const result = await fetchJsonSafe(groupedUrl);
    if (!result.ok || !result.payload) return;
    anyUpstreamOk = true;
    const payload = result.payload;
    if (
      payload.success === false ||
      !currencyMatches(payload.currency, currency) ||
      !payload.data ||
      typeof payload.data !== "object"
    ) {
      return;
    }
    let added = 0;
    for (const [dateKey, entry] of Object.entries(payload.data)) {
      if (entry && typeof entry === "object") {
        const rawPrice = entry.price ?? entry.value;
        const rawDate = entry.departure_at || dateKey;
        if (
          recordPrice(prices, dateKey, rawPrice, month) ||
          recordPrice(prices, rawDate, rawPrice, month)
        ) {
          added += 1;
        }
      }
    }
    const tag = `grouped_prices:${mktLabel(mkt)}`;
    if (added > 0 && !sources.includes(tag)) sources.push(tag);
  };

  const tryPricesForDates = async (mkt, includeOneWay) => {
    const datesUrl =
      `https://api.travelpayouts.com/aviasales/v3/prices_for_dates` +
      `?origin=${encodeURIComponent(origin)}` +
      `&destination=${encodeURIComponent(destination)}` +
      `&departure_at=${encodeURIComponent(month)}` +
      (includeOneWay ? `&one_way=${oneWayParam}` : "") +
      `&sorting=price` +
      `&limit=30` +
      marketParam(mkt) +
      `&currency=${encodeURIComponent(lowerCurrency)}` +
      `&token=${encodeURIComponent(token)}`;

    const result = await fetchJsonSafe(datesUrl);
    if (!result.ok || !result.payload) return;
    anyUpstreamOk = true;
    const payload = result.payload;
    const items = Array.isArray(payload.data) ? payload.data : [];
    if (payload.success === false || !currencyMatches(payload.currency, currency)) {
      return;
    }
    let added = 0;
    for (const item of items) {
      if (!item || typeof item !== "object") continue;
      if (!currencyMatches(item.currency, currency)) continue;
      if (recordPrice(prices, item.departure_at, item.price, month)) {
        added += 1;
      }
    }
    const tag = `prices_for_dates:${mktLabel(mkt)}${includeOneWay ? "" : ":any"}`;
    if (added > 0 && !sources.includes(tag)) sources.push(tag);
  };

  const tryLegacyCalendar = async (mkt) => {
    const legacyUrl =
      `https://api.travelpayouts.com/v1/prices/calendar` +
      `?origin=${encodeURIComponent(origin)}` +
      `&destination=${encodeURIComponent(destination)}` +
      `&depart_date=${encodeURIComponent(month)}` +
      `&calendar_type=departure_date` +
      marketParam(mkt) +
      `&currency=${encodeURIComponent(lowerCurrency)}` +
      `&token=${encodeURIComponent(token)}`;

    const result = await fetchJsonSafe(legacyUrl);
    if (!result.ok || !result.payload) return;
    anyUpstreamOk = true;
    const payload = result.payload;
    if (
      payload.success === false ||
      !currencyMatches(payload.currency, currency) ||
      !payload.data ||
      typeof payload.data !== "object"
    ) {
      return;
    }
    let added = 0;
    for (const [dateKey, entry] of Object.entries(payload.data)) {
      if (entry && typeof entry === "object") {
        const rawPrice = entry.price ?? entry.value;
        const rawDate = entry.departure_at || dateKey;
        if (
          recordPrice(prices, dateKey, rawPrice, month) ||
          recordPrice(prices, rawDate, rawPrice, month)
        ) {
          added += 1;
        }
      }
    }
    const tag = `prices_calendar:${mktLabel(mkt)}`;
    if (added > 0 && !sources.includes(tag)) sources.push(tag);
  };

  for (const mkt of markets) {
    marketsTried.push(mktLabel(mkt));
    try {
      await tryGroupedPrices(mkt);
    } catch {
      // continue
    }
    if (Object.keys(prices).length < 15) {
      try {
        await tryPricesForDates(mkt, true);
      } catch {
        // continue
      }
    }
    if (Object.keys(prices).length < 15) {
      try {
        await tryLegacyCalendar(mkt);
      } catch {
        // continue
      }
    }
    if (Object.keys(prices).length < 5) {
      try {
        await tryPricesForDates(mkt, false);
      } catch {
        // continue
      }
    }
    if (Object.keys(prices).length >= 15) {
      break;
    }
  }

  return { prices, sources, marketsTried, anyUpstreamOk };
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
        return jsonResponse(
          { error: "TRAVELPAYOUTS_TOKEN abhi Worker mein set nahi hua hai." },
          500,
          "no-store"
        );
      }

      const apiUrl =
        `https://api.travelpayouts.com/aviasales/v3/prices_for_dates` +
        `?origin=${encodeURIComponent(origin)}` +
        `&destination=${encodeURIComponent(destination)}` +
        `&currency=${encodeURIComponent(currency.toLowerCase())}` +
        `&limit=6&sorting=price&token=${encodeURIComponent(token)}`;

      try {
        const res = await fetch(apiUrl, {
          headers: { Accept: "application/json" },
        });

        if (!res.ok) {
          return jsonResponse(
            {
              error: "Travelpayouts API ne valid response nahi diya.",
              status: res.status,
              currency,
            },
            502,
            "no-store"
          );
        }

        const payload = await res.json();
        const rawItems = Array.isArray(payload?.data) ? payload.data : [];

        const strictDeals = rawItems
          .filter((item) => currencyMatches(item?.currency, currency))
          .map((item) => ({
            ...item,
            currency,
          }));

        return jsonResponse(
          {
            marker,
            origin,
            destination,
            currency,
            data: strictDeals,
          },
          200,
          strictDeals.length > 0 ? "public, max-age=1800" : "no-store"
        );
      } catch {
        return jsonResponse(
          {
            error: "Travelpayouts API se data nahi mil paya.",
            currency,
          },
          502,
          "no-store"
        );
      }
    }

    // 2. /api/geo endpoint using Cloudflare's native country detection (no external API needed)
    if (url.pathname === "/api/geo") {
      const cfCountry = request.cf?.country || request.headers.get("CF-IPCountry") || "";
      const countryCode = /^[A-Z]{2}$/.test(String(cfCountry).toUpperCase())
        ? String(cfCountry).toUpperCase()
        : null;
      const city =
        typeof request.cf?.city === "string" && request.cf.city.trim()
          ? request.cf.city.trim()
          : null;

      return jsonResponse({ countryCode, city }, 200, "no-store");
    }

    // 3. /api/calendar endpoint for Green/Yellow/Red price calendar
    if (url.pathname === "/api/calendar") {
      const origin = normalizeAirportCode(url.searchParams.get("origin"), "");
      const destination = normalizeAirportCode(url.searchParams.get("destination"), "");
      const currency = normalizeCurrency(url.searchParams.get("currency"));
      const month = normalizeMonth(url.searchParams.get("month"));
      const oneWay = url.searchParams.get("one_way") !== "false";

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
            error: "TRAVELPAYOUTS_TOKEN abhi Worker mein set nahi hua hai.",
            prices: {},
          },
          500,
          "no-store"
        );
      }

      const { prices, sources, marketsTried, anyUpstreamOk } = await fetchCalendarPrices({
        origin,
        destination,
        currency,
        month,
        oneWay,
        token,
      });

      const hasPrices = Object.keys(prices).length > 0;
      const body = {
        origin,
        destination,
        currency,
        month,
        prices,
        sources,
        marketsTried,
      };
      if (!hasPrices && !anyUpstreamOk) {
        body.error = "Travelpayouts calendar API did not return a valid response.";
      }

      return jsonResponse(
        body,
        200,
        hasPrices ? "public, max-age=1800" : "no-store"
      );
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
