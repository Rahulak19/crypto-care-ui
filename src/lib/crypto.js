/**
 * Market + news data layer.
 *
 * Primary provider: CoinGecko public API (no API key required, CORS enabled).
 * News: public RSS feeds converted to JSON.
 * Subscriptions: optional backend with built-in default plans as fallback.
 *
 * Every request is cached in memory + sessionStorage and de-duplicated so the
 * UI never fires the same request several times while one is in flight.
 */
import { getBackendUrl } from "./backend";
import { stripHtml, toNumber } from "./format";

const CG = "https://api.coingecko.com/api/v3";
const SS_PREFIX = "cc:cache:";

const memory = new Map();
const inflight = new Map();

async function fetchJson(url, { timeout = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) {
      let message = `Request failed (${res.status})`;
      if (res.status === 429) {
        message = "The market data provider is rate limiting requests. Please try again in a moment.";
      } else if (res.status === 404) {
        message = "We couldn't find that resource.";
      } else {
        try {
          const body = await res.json();
          if (body?.status?.error_message) message = body.status.error_message;
        } catch {
          /* ignore non-json error body */
        }
      }
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("The request timed out. Please check your connection and try again.");
    }
    if (
      err instanceof TypeError ||
      /failed to fetch|networkerror|load failed/i.test(String(err?.message || ""))
    ) {
      const networkError = new Error(
        "Unable to reach the market data provider. It may be temporarily rate limiting requests — please try again in a moment."
      );
      networkError.code = "NETWORK";
      throw networkError;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function readStored(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SS_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStored(key, entry) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SS_PREFIX + key, JSON.stringify(entry));
  } catch {
    /* storage may be full or disabled */
  }
}

async function cached(key, ttl, loader) {
  const now = Date.now();
  const mem = memory.get(key);
  if (mem && mem.expires > now) return mem.data;

  const stored = readStored(key);
  if (stored && stored.expires > now) {
    memory.set(key, stored);
    return stored.data;
  }

  if (inflight.has(key)) return inflight.get(key);

  const promise = (async () => {
    try {
      const data = await loader();
      const entry = { data, expires: Date.now() + ttl };
      memory.set(key, entry);
      writeStored(key, entry);
      return data;
    } catch (err) {
      // Serve stale cached data rather than showing an empty screen.
      const stale = memory.get(key) || stored;
      if (stale && stale.data !== undefined) return stale.data;
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}

/* ============================================================
   MARKET DATA
   ============================================================ */

export const TIME_FRAMES = [
  { value: "24h", label: "24H", days: 1 },
  { value: "7d", label: "7D", days: 7 },
  { value: "30d", label: "30D", days: 30 },
  { value: "3m", label: "3M", days: 90 },
  { value: "1y", label: "1Y", days: 365 },
];

export const DEFAULT_COIN_UUID = "bitcoin";

function mapCoin(c) {
  const change = toNumber(c.price_change_percentage_24h);
  return {
    uuid: c.id,
    id: c.id,
    name: c.name,
    symbol: (c.symbol || "").toUpperCase(),
    iconUrl: c.image,
    price: c.current_price,
    marketCap: c.market_cap,
    "24hVolume": c.total_volume,
    change: (change ?? 0).toFixed(2),
    rank: c.market_cap_rank,
    high24h: c.high_24h,
    low24h: c.low_24h,
    allTimeHigh: { price: c.ath, changePercent: c.ath_change_percentage },
    circulatingSupply: c.circulating_supply,
    totalSupply: c.total_supply,
    maxSupply: c.max_supply,
    supply: {
      confirmed: c.circulating_supply != null,
      circulating: c.circulating_supply,
      total: c.total_supply ?? c.max_supply ?? c.circulating_supply,
    },
  };
}

export async function fetchMarketData() {
  const [markets, global] = await Promise.all([
    cached("markets:top100", 60_000, () =>
      fetchJson(
        `${CG}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
      )
    ),
    cached("global", 300_000, () => fetchJson(`${CG}/global`)).catch(() => null),
  ]);

  if (!Array.isArray(markets) || markets.length === 0) {
    throw new Error("The market data provider returned an empty response.");
  }

  const coins = markets.map(mapCoin);
  const g = global?.data || {};

  const sumMarketCap = coins.reduce((acc, c) => acc + (toNumber(c.marketCap) || 0), 0);
  const sumVolume = coins.reduce((acc, c) => acc + (toNumber(c["24hVolume"]) || 0), 0);
  const btc = coins.find((c) => c.symbol === "BTC");

  const stats = {
    totalCoins: g.active_cryptocurrencies ?? coins.length,
    totalExchanges: g.markets ?? null,
    totalMarkets: g.markets ?? null,
    totalMarketCap: g.total_market_cap?.usd ?? sumMarketCap,
    total24hVolume: g.total_volume?.usd ?? sumVolume,
    btcDominance: g.market_cap_percentage?.btc ?? (btc && sumMarketCap ? (btc.marketCap / sumMarketCap) * 100 : null),
    ethDominance: g.market_cap_percentage?.eth ?? null,
  };

  return { status: "success", data: { stats, coins } };
}

export async function fetchGlobalStats() {
  const data = await fetchMarketData();
  return { status: "success", data: data.data.stats };
}

/* ============================================================
   COIN DETAILS
   ============================================================ */

function buildLinks(j) {
  const l = j.links || {};
  const out = [];
  const push = (type, name, url) => {
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return;
    if (out.some((entry) => entry.url === url)) return;
    out.push({ type, name, url });
  };

  push("website", "Official Website", (l.homepage || []).find(Boolean));
  push("whitepaper", "Whitepaper", l.whitepaper);
  push("explorer", "Blockchain Explorer", (l.blockchain_site || []).find(Boolean));
  if (l.subreddit_url) push("social", "Reddit", l.subreddit_url);
  if (l.twitter_screen_name) push("social", "Twitter", `https://twitter.com/${l.twitter_screen_name}`);
  if (l.telegram_channel_identifier) push("social", "Telegram", `https://t.me/${l.telegram_channel_identifier}`);
  push("code", "GitHub", (l.repos_url?.github || []).find(Boolean));

  return out.slice(0, 6);
}

export async function fetchCoinDetails(coinId) {
  if (!coinId) throw new Error("No coin selected.");
  const id = encodeURIComponent(coinId);
  const j = await cached(`coin:${id}`, 300_000, () =>
    fetchJson(
      `${CG}/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
    )
  );

  if (!j || !j.id) throw new Error("Coin details are unavailable.");

  const md = j.market_data || {};
  const circulating = toNumber(md.circulating_supply);
  const total = toNumber(md.total_supply);
  const max = toNumber(md.max_supply);
  const description =
    stripHtml(j.description?.en || "") ||
    `${j.name} (${(j.symbol || "").toUpperCase()}) is a digital asset tracked in real time across major exchanges.`;

  const coin = {
    uuid: j.id,
    id: j.id,
    name: j.name,
    symbol: (j.symbol || "").toUpperCase(),
    iconUrl: j.image?.large || j.image?.small || "",
    price: md.current_price?.usd,
    rank: j.market_cap_rank ?? j.coingecko_rank,
    "24hVolume": md.total_volume?.usd,
    marketCap: md.market_cap?.usd,
    fullyDilutedValuation: md.fully_diluted_valuation?.usd,
    change24h: md.price_change_percentage_24h,
    high24h: md.high_24h?.usd,
    low24h: md.low_24h?.usd,
    allTimeHigh: {
      price: md.ath?.usd,
      changePercent: md.ath_change_percentage?.usd,
      date: md.ath_date?.usd,
    },
    circulatingSupply: circulating,
    totalSupply: total ?? max ?? circulating,
    maxSupply: max,
    supply: {
      confirmed: circulating != null,
      circulating,
      total: total ?? max ?? circulating,
    },
    description,
    links: buildLinks(j),
    categories: (j.categories || []).filter(Boolean).slice(0, 4),
    hashingAlgorithm: j.hashing_algorithm || null,
    genesisDate: j.genesis_date || null,
  };

  return { status: "success", data: { coin } };
}

/* ============================================================
   PRICE HISTORY
   ============================================================ */

export function getTimeFrameConfig(timeperiod) {
  return TIME_FRAMES.find((f) => f.value === timeperiod) || TIME_FRAMES[1];
}

export async function fetchCoinHistory(coinId, timeperiod = "7d") {
  if (!coinId) throw new Error("No coin selected.");
  const frame = getTimeFrameConfig(timeperiod);
  const id = encodeURIComponent(coinId);

  const j = await cached(`chart:${id}:${frame.days}`, 180_000, () =>
    fetchJson(`${CG}/coins/${id}/market_chart?vs_currency=usd&days=${frame.days}`)
  );

  const prices = Array.isArray(j?.prices) ? j.prices : [];
  if (prices.length === 0) throw new Error("No price history is available for this coin.");

  const history = prices.map(([timestamp, price]) => ({
    timestamp: Math.floor(timestamp / 1000),
    price,
  }));

  const first = toNumber(history[0]?.price);
  const last = toNumber(history[history.length - 1]?.price);
  const change = first && last != null ? ((last - first) / first) * 100 : 0;

  return {
    status: "success",
    data: {
      coin: coinId,
      change: change.toFixed(2),
      history,
      timeframe: frame.value,
    },
  };
}

/* ============================================================
   NEWS (public RSS feeds via rss2json)
   ============================================================ */

export const NEWS_CATEGORIES = ["All", "Bitcoin", "Ethereum", "DeFi", "Altcoins", "Regulation"];

const NEWS_FILTERS = {
  Bitcoin: ["bitcoin", "btc"],
  Ethereum: ["ethereum", "ether", "eth "],
  DeFi: ["defi", "decentralized finance", "stablecoin", "uniswap", "aave", "liquidity", "dex", "lending", "yield"],
  Altcoins: ["solana", "xrp", "cardano", "dogecoin", "bnb", "altcoin", "memecoin", "ripple", "chainlink", "avalanche"],
  Regulation: ["sec ", "regulat", "law", "legal", "court", "etf", "policy", "congress", "ban", "tax", "sanction"],
};

const NEWS_FEEDS = [
  { url: "https://www.coindesk.com/arc/outboundfeeds/rss/", source: "CoinDesk" },
  { url: "https://cointelegraph.com/rss", source: "Cointelegraph" },
];

function parseRssItem(item, source) {
  const raw = item.description || item.content || "";
  const imgMatch = raw.match(/<img[^>]+src=["']([^"']+)["']/i) || raw.match(/src=["']([^"']+)["']/i);
  let imageUrl = item.thumbnail || item.enclosure?.link || (imgMatch ? imgMatch[1] : "");
  if (typeof imageUrl === "string" && imageUrl.startsWith("http://")) {
    imageUrl = `https://${imageUrl.slice(7)}`;
  }
  const text = stripHtml(raw);
  const published = new Date(item.pubDate || Date.now());

  return {
    id: String(item.guid || item.link || item.title || Math.random()),
    title: stripHtml(item.title || "Untitled"),
    url: typeof item.link === "string" ? item.link : "#",
    excerpt: text.length > 190 ? `${text.slice(0, 187).trimEnd()}…` : text,
    imageUrl: /^https?:\/\//i.test(imageUrl || "") ? imageUrl : "",
    source,
    publishedAt: Number.isNaN(published.getTime()) ? new Date().toISOString() : published.toISOString(),
  };
}

export async function fetchNews(category = "All", count = 12) {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map((feed) =>
      cached(`news:${feed.source}`, 300_000, async () => {
        const j = await fetchJson(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}&count=20`,
          { timeout: 15000 }
        );
        if (j?.status !== "ok" || !Array.isArray(j.items)) {
          throw new Error("The news feed is unavailable.");
        }
        return j.items.map((item) => parseRssItem(item, feed.source));
      })
    )
  );

  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  if (merged.length === 0) {
    const firstError = results.find((r) => r.status === "rejected")?.reason;
    throw new Error(firstError?.message || "Unable to load the latest crypto news.");
  }

  const seen = new Set();
  let items = merged
    .slice()
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .filter((item) => {
      const key = item.title.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const keywords = NEWS_FILTERS[category];
  if (keywords) {
    items = items.filter((item) => {
      const haystack = ` ${item.title} ${item.excerpt} `.toLowerCase();
      return keywords.some((k) => haystack.includes(k));
    });
  }

  return {
    status: "success",
    data: items.slice(0, count),
  };
}

/* ============================================================
   SUBSCRIPTION PLANS
   ============================================================ */

export const DEFAULT_PLANS = [
  {
    id: 1,
    plan_name: "Starter",
    plan_cost_in_usd: 0,
    perDayCoins: 10,
    loginPerDay: 5,
    plan_duration_in_days: 7,
    lifeTimeLimit: 3,
  },
  {
    id: 2,
    plan_name: "Pro Trader",
    plan_cost_in_usd: 29,
    perDayCoins: 0,
    loginPerDay: 0,
    plan_duration_in_days: 30,
    lifeTimeLimit: 0,
  },
  {
    id: 3,
    plan_name: "Whale",
    plan_cost_in_usd: 99,
    perDayCoins: 0,
    loginPerDay: 0,
    plan_duration_in_days: 365,
    lifeTimeLimit: 0,
  },
];

let plansFallbackUntil = 0;

export async function fetchPlans() {
  if (Date.now() < plansFallbackUntil) {
    return { status: "success", data: DEFAULT_PLANS };
  }
  try {
    const remote = await fetchJson(`${getBackendUrl()}/subscription/getPlans`, { timeout: 2500 });
    const plans = Array.isArray(remote) ? remote : remote?.data ?? remote?.plans;
    if (Array.isArray(plans) && plans.length > 0) {
      return { status: "success", data: plans };
    }
  } catch {
    /* Backend not reachable — skip it for a short while and use the built-in plans. */
    plansFallbackUntil = Date.now() + 2 * 60 * 1000;
  }
  return { status: "success", data: DEFAULT_PLANS };
}
