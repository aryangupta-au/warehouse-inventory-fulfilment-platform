import { useEffect, useState } from 'react';
const BASE = import.meta.env.VITE_API_BASE ?? '';
function token(): string | null { return localStorage.getItem('warehouse-token'); }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(options.headers ?? {}) } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message ?? `Request failed (${res.status})`);
  return body as T;
}
export const warehouseApi = {
  login: (email: string, password: string) => api<{ token: string }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  dashboard: () => api('/api/reports/dashboard'),
  products: (q = '') => api(`/api/products?q=${encodeURIComponent(q)}`),
  lookup: (code: string) => api(`/api/products/lookup/${encodeURIComponent(code)}`),
  stock: () => api('/api/stock?pageSize=100'),
  lowStock: () => api('/api/stock/low'),
  orders: (status = '') => api(`/api/orders${status ? `?status=${status}` : ''}`),
  allocate: (id: string) => api(`/api/orders/${id}/allocate`, { method: 'POST', body: '{}' }),
  pick: (id: string, sku: string, qty: number) => api(`/api/orders/${id}/pick`, { method: 'POST', body: JSON.stringify({ sku, qty }) }),
  transition: (id: string, to: string) => api(`/api/orders/${id}/transition`, { method: 'POST', body: JSON.stringify({ to }) }),
  locations: () => api('/api/locations'),
  valuation: () => api('/api/reports/valuation'),
  purchaseOrders: () => api('/api/purchase-orders'),
  suggestPurchaseOrders: () => api('/api/purchase-orders/suggest'),
  cycleCounts: () => api('/api/cycle-counts'),
  audit: () => api('/api/audit'),
};

export function useApi<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let live = true; setLoading(true);
    loader().then((d) => { if (live) { setData(d); setError(null); } })
      .catch((e: Error) => { if (live) setError(e.message); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, error, loading };
}
