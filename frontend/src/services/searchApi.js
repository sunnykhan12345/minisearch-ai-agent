const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Sends a text search query, category, and optional location ({ lat, lon } or { city })
 * to the Express /api/search endpoint.
 */
export async function searchQuery({ query, category = 'All', location = null, signal }) {
  const response = await fetch(`${API_BASE_URL}/api/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, category, location }),
    signal,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Search request failed (${response.status})`);
  }

  return data;
}
