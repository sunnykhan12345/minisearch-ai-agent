const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Sends a search query and category ('All' or 'Images') to the backend /api/search endpoint.
 */
export async function searchQuery({ query, category = 'All', signal }) {
  const response = await fetch(`${API_BASE_URL}/api/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, category }),
    signal,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Search request failed (${response.status})`);
  }

  return data;
}
