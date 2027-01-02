export const CURRENCY_STORAGE_KEY = 'bookzora_currency';
export const CURRENCY_MANUAL_KEY = 'bookzora_currency_manual';

const ISO_CURRENCY_RE = /^[A-Z]{3}$/;

/** Known query parameter names used by booking & affiliate partners for currency. */
const CURRENCY_PARAM_KEYS = new Set([
  'currency',
  'curr',
  'cur',
  'currency_code',
  'currencycode',
  'display_currency',
  'displaycurrency',
  'selected_currency',
  'selectedcurrency',
]);

/** Common query parameter names that wrap encoded outbound destination URLs. */
const NESTED_URL_PARAM_KEYS = new Set([
  'u',
  'url',
  'target',
  'redirect',
  'redirect_url',
  'to',
  'next',
  'dest',
  'destination',
  'deep_link',
  'deeplink',
]);

/** Non-booking social / internal hosts that should never receive a currency query parameter. */
const EXCLUDED_HOSTS = new Set([
  't.me',
  'telegram.me',
  'telegram.org',
  'bookzora.online',
  'www.bookzora.online',
]);

const MAX_NESTING_DEPTH = 3;

function normalizeCurrencyCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  return ISO_CURRENCY_RE.test(code) ? code : null;
}

/**
 * Persists the user's selected currency to both sessionStorage and localStorage
 * so every tab, route, and silent redirect interceptor shares one source of truth.
 */
export function persistActiveCurrency(code: string, isManual?: boolean): void {
  const normalized = normalizeCurrencyCode(code);
  if (!normalized) return;
  try {
    sessionStorage.setItem(CURRENCY_STORAGE_KEY, normalized);
    localStorage.setItem(CURRENCY_STORAGE_KEY, normalized);
    if (isManual === true) {
      sessionStorage.setItem(CURRENCY_MANUAL_KEY, '1');
      localStorage.setItem(CURRENCY_MANUAL_KEY, '1');
    }
  } catch {
    // ignore storage restrictions (e.g. private mode / sandboxed iframes)
  }
}

/**
 * Single source of truth resolver for the active currency code.
 * Priority: explicit arg -> URL ?currency= -> sessionStorage -> localStorage -> 'USD'.
 */
export function getActiveCurrency(explicitCurrency?: string | null): string {
  const explicit = normalizeCurrencyCode(explicitCurrency);
  if (explicit) return explicit;

  if (typeof window !== 'undefined') {
    try {
      const fromUrl = normalizeCurrencyCode(
        new URLSearchParams(window.location.search).get('currency')
      );
      if (fromUrl) return fromUrl;
    } catch {
      // ignore URL errors
    }

    try {
      const fromSession = normalizeCurrencyCode(sessionStorage.getItem(CURRENCY_STORAGE_KEY));
      if (fromSession) return fromSession;
    } catch {
      // ignore storage errors
    }

    try {
      const fromLocal = normalizeCurrencyCode(localStorage.getItem(CURRENCY_STORAGE_KEY));
      if (fromLocal) return fromLocal;
    } catch {
      // ignore storage errors
    }
  }

  return 'USD';
}

function isExcludedOutboundUrl(parsed: URL): boolean {
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return true;
  }

  const host = parsed.hostname.toLowerCase();
  if (EXCLUDED_HOSTS.has(host) || host.endsWith('.bookzora.online')) {
    return true;
  }

  if (typeof window !== 'undefined' && parsed.origin === window.location.origin) {
    return true;
  }

  return false;
}

function looksLikeHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed);
}

/**
 * Attempts to decode percent-encoded target URLs (including single or double encoding)
 * while remembering how many times it was decoded so we re-encode accurately.
 */
function tryDecodeNestedUrl(rawValue: string): { decoded: string; decodeCount: number } | null {
  if (looksLikeHttpUrl(rawValue)) {
    return { decoded: rawValue.trim(), decodeCount: 0 };
  }

  let current = rawValue;
  for (let i = 1; i <= 2; i += 1) {
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
      if (looksLikeHttpUrl(current)) {
        return { decoded: current.trim(), decodeCount: i };
      }
    } catch {
      break;
    }
  }

  return null;
}

function injectCurrencyRecursive(rawUrl: string, currency: string, depth: number): string {
  if (depth > MAX_NESTING_DEPTH) return rawUrl;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  if (isExcludedOutboundUrl(parsed)) {
    return rawUrl;
  }

  const entries = Array.from(parsed.searchParams.entries());
  const nextParams = new URLSearchParams();
  let hasCanonicalCurrency = false;

  for (const [key, value] of entries) {
    const lowerKey = key.toLowerCase();

    if (CURRENCY_PARAM_KEYS.has(lowerKey)) {
      if (lowerKey === 'currency') {
        hasCanonicalCurrency = true;
      }
      nextParams.append(key, currency);
      continue;
    }

    if (NESTED_URL_PARAM_KEYS.has(lowerKey)) {
      const nested = tryDecodeNestedUrl(value);
      if (nested) {
        let updatedInner = injectCurrencyRecursive(nested.decoded, currency, depth + 1);
        // URLSearchParams already performs one round of percent-encoding when serialized.
        // If the source value was double-encoded, apply one extra encodeURIComponent layer.
        for (let i = 1; i < nested.decodeCount; i += 1) {
          updatedInner = encodeURIComponent(updatedInner);
        }
        nextParams.append(key, updatedInner);
        continue;
      }
    }

    nextParams.append(key, value);
  }

  if (!hasCanonicalCurrency) {
    nextParams.set('currency', currency);
  }

  parsed.search = nextParams.toString();
  return parsed.toString();
}

/**
 * Central currency-injection helper for ALL outbound booking & affiliate links
 * (Aviasales, Wingie, Trip.com, Kiwi, Expedia, Travelpayouts wrappers, etc.).
 *
 * - Preserves all affiliate tracking parameters (marker, trs, p, campaign_id, u, etc.).
 * - Overwrites any existing known currency key (`currency`, `curr`, `cur`, etc.).
 * - Injects `currency=<SELECTED_CODE>` inside decoded nested target URLs as well as outer URL.
 * - Never throws, never mutates internal/same-origin/Telegram/non-HTTP URLs.
 */
export function buildCurrencySafeOutboundUrl(
  rawUrl: string,
  selectedCurrency?: string | null
): string {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const trimmed = rawUrl.trim();
  if (!trimmed || !looksLikeHttpUrl(trimmed)) return rawUrl;

  const currency = getActiveCurrency(selectedCurrency);
  return injectCurrencyRecursive(trimmed, currency, 0);
}

function rewriteAnchorElement(anchor: HTMLAnchorElement, currency: string): void {
  const rawHref = anchor.getAttribute('href');
  if (!rawHref || !looksLikeHttpUrl(rawHref)) return;

  const safeHref = buildCurrencySafeOutboundUrl(rawHref, currency);
  if (safeHref !== rawHref) {
    anchor.setAttribute('href', safeHref);
  }
}

/**
 * Silently scans the live DOM and updates every outbound booking/affiliate anchor
 * so hover previews, copy-link, and instant clicks always carry the latest currency.
 */
export function syncOutboundAnchorsCurrency(selectedCurrency?: string | null): void {
  if (typeof document === 'undefined') return;
  const currency = getActiveCurrency(selectedCurrency);
  const anchors = document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]');
  anchors.forEach((anchor) => rewriteAnchorElement(anchor, currency));
}

function findAnchorFromEvent(event: Event): HTMLAnchorElement | null {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  for (const node of path) {
    if (node instanceof HTMLAnchorElement && node.hasAttribute('href')) {
      return node;
    }
  }
  const target = event.target;
  if (target instanceof Element) {
    return target.closest('a[href]');
  }
  return null;
}

/**
 * Installs a silent, zero-popup global guard across the entire app:
 * 1. Capture-phase click & auxclick listeners rewrite outbound anchors (including Shadow DOM).
 * 2. MutationObserver silently rewrites dynamically rendered partner/widget cards on arrival.
 * 3. window.open wrapper silently injects currency into programmatic partner redirects.
 */
export function installGlobalOutboundCurrencyGuard(
  getCurrency?: () => string
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const resolveCurrency = () => getActiveCurrency(getCurrency?.());

  // 1. Capture-phase click & auxclick interceptor (runs before browser navigation, zero friction)
  const handlePointerNav = (event: Event) => {
    const anchor = findAnchorFromEvent(event);
    if (!anchor) return;
    rewriteAnchorElement(anchor, resolveCurrency());
  };

  document.addEventListener('click', handlePointerNav, true);
  document.addEventListener('auxclick', handlePointerNav, true);

  // 2. MutationObserver for dynamically injected booking cards (e.g., Travelpayouts White Label)
  const observer = new MutationObserver((mutations) => {
    const currency = resolveCurrency();
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.target instanceof HTMLAnchorElement) {
        rewriteAnchorElement(mutation.target, currency);
        continue;
      }
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLAnchorElement) {
            rewriteAnchorElement(node, currency);
          } else if (node instanceof Element) {
            const nestedAnchors = node.querySelectorAll<HTMLAnchorElement>('a[href^="http"]');
            nestedAnchors.forEach((a) => rewriteAnchorElement(a, currency));
          }
        });
      }
    }
  });

  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href'],
    });
  }

  // Initial pass for already-mounted anchors
  syncOutboundAnchorsCurrency(resolveCurrency());

  // 3. Safe window.open wrapper for JS-driven partner redirects
  const originalOpen = window.open.bind(window);
  window.open = ((
    url?: string | URL,
    target?: string,
    features?: string
  ): Window | null => {
    if (typeof url === 'string' && looksLikeHttpUrl(url)) {
      return originalOpen(buildCurrencySafeOutboundUrl(url, resolveCurrency()), target, features);
    }
    if (url instanceof URL && (url.protocol === 'https:' || url.protocol === 'http:')) {
      return originalOpen(
        buildCurrencySafeOutboundUrl(url.toString(), resolveCurrency()),
        target,
        features
      );
    }
    return originalOpen(url, target, features);
  }) as typeof window.open;

  return () => {
    document.removeEventListener('click', handlePointerNav, true);
    document.removeEventListener('auxclick', handlePointerNav, true);
    observer.disconnect();
    window.open = originalOpen;
  };
}
