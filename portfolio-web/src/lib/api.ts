const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://43.173.33.116:3001').replace(/\/+$/, '');

/**
 * Fetch a public collection with ISR caching (60s) so Vercel Edge absorbs traffic spikes
 * and protects small backend servers + Supabase from redundant database queries.
 */
export async function getPublicCollection<T>(path: string, revalidateSeconds = 60): Promise<T[]> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return [];

    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as T[]) : [];
  } catch {
    return [];
  }
}

/** Fetch a single public resource by path (e.g. `/works/12`) with ISR caching. */
export async function getPublicItem<T>(path: string, revalidateSeconds = 60): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: revalidateSeconds },
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) return null;

    const data: unknown = await response.json();
    return data && typeof data === 'object' ? (data as T) : null;
  } catch {
    return null;
  }
}
