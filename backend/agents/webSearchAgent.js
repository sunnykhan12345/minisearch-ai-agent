import { searchWeb } from '../services/webSearchService.js';

/**
 * Web Search Agent: fetches live websites and images for the user's query.
 */
export async function runWebSearchAgent({ query, category }) {
  const response = await searchWeb({ query, category });
  return {
    results: response.results,
    images: response.images,
    warning: response.available ? null : response.reason,
  };
}
