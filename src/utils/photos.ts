const clientCache = new Map<string, string | null>();
const pendingRequests = new Map<string, Promise<string | null>>();

export async function fetchPlacePhoto(query: string): Promise<string | null> {
  const key = query.trim().toLowerCase();
  if (!key) return null;

  if (clientCache.has(key)) {
    return clientCache.get(key) ?? null;
  }
  const pending = pendingRequests.get(key);
  if (pending) return pending;

  const promise = fetch(`/api/place-photo?q=${encodeURIComponent(query.trim())}`)
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as { url?: string | null };
      const url = typeof data?.url === 'string' && data.url.startsWith('https://') ? data.url : null;
      clientCache.set(key, url);
      return url;
    })
    .catch(() => {
      clientCache.set(key, null);
      return null;
    })
    .finally(() => {
      pendingRequests.delete(key);
    });

  pendingRequests.set(key, promise);
  return promise;
}
