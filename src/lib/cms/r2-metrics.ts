import "server-only";

export type R2OpType = "GET" | "HEAD" | "LIST" | "PUT";

export interface R2MetricsSnapshot {
  enabled: boolean;
  totals: Record<R2OpType, number>;
  cache: Record<string, { hits: number; misses: number; coalesced: number }>;
  byPurpose: Record<string, number>;
}

const isEnabled = () =>
  process.env.NODE_ENV === "development" || process.env.R2_METRICS === "1";

const globalMetrics = globalThis as typeof globalThis & {
  __r2Metrics?: {
    totals: Record<R2OpType, number>;
    cache: Record<string, { hits: number; misses: number; coalesced: number }>;
    byPurpose: Record<string, number>;
  };
};

function store() {
  if (!globalMetrics.__r2Metrics) {
    globalMetrics.__r2Metrics = {
      totals: { GET: 0, HEAD: 0, LIST: 0, PUT: 0 },
      cache: {},
      byPurpose: {},
    };
  }
  return globalMetrics.__r2Metrics;
}

export function recordR2Op(op: R2OpType, purpose = "storage") {
  if (!isEnabled()) return;
  const s = store();
  s.totals[op] += 1;
  const label = `${op}:${purpose}`;
  s.byPurpose[label] = (s.byPurpose[label] ?? 0) + 1;
}

export function recordCacheEvent(name: string, event: "hit" | "miss" | "coalesced") {
  if (!isEnabled()) return;
  const s = store();
  if (!s.cache[name]) s.cache[name] = { hits: 0, misses: 0, coalesced: 0 };
  if (event === "hit") s.cache[name].hits += 1;
  else if (event === "miss") s.cache[name].misses += 1;
  else s.cache[name].coalesced += 1;
}

export function getR2Metrics(): R2MetricsSnapshot {
  if (!isEnabled()) {
    return {
      enabled: false,
      totals: { GET: 0, HEAD: 0, LIST: 0, PUT: 0 },
      cache: {},
      byPurpose: {},
    };
  }
  const s = store();
  return {
    enabled: true,
    totals: { ...s.totals },
    cache: Object.fromEntries(
      Object.entries(s.cache).map(([k, v]) => [k, { ...v }]),
    ),
    byPurpose: { ...s.byPurpose },
  };
}

export function resetR2Metrics() {
  if (!isEnabled()) return;
  globalMetrics.__r2Metrics = {
    totals: { GET: 0, HEAD: 0, LIST: 0, PUT: 0 },
    cache: {},
    byPurpose: {},
  };
}
