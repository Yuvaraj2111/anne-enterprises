import { useEffect, useState } from "react";

// Set VITE_API_URL when the API lives on another domain (e.g. https://api.example.com).
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function mediaUrl(url) {
  if (!url) return null;
  if (/^https?:\/\/|^\/images\//.test(url)) return url; // full links, and pictures shipped with the site
  return `${BASE}${url}`;
}

export async function api(path, options = {}) {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    let msg = "Something went wrong. Please try again.";
    if (data?.detail) {
      msg = Array.isArray(data.detail)
        ? data.detail.map((d) => `${d.loc?.slice(-1)[0] ?? ""}: ${d.msg}`).join(" · ")
        : data.detail;
    }
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

const cache = new Map();

/** Fetch + cache a GET endpoint. Returns { data, error, loading }. */
export function useApi(path) {
  const [state, setState] = useState(() =>
    path && cache.has(path) ? { data: cache.get(path), error: null, loading: false } : { data: null, error: null, loading: !!path }
  );
  useEffect(() => {
    if (!path) return;
    let alive = true;
    if (cache.has(path)) {
      setState({ data: cache.get(path), error: null, loading: false });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path)
      .then((d) => {
        cache.set(path, d);
        alive && setState({ data: d, error: null, loading: false });
      })
      .catch((e) => alive && setState({ data: null, error: e, loading: false }));
    return () => {
      alive = false;
    };
  }, [path]);
  return state;
}
