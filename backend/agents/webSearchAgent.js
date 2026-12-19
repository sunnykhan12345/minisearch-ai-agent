import { searchWeb } from '../services/webSearchService.js';

/**
 * Web Search Agent: searches the internet via Tavily or Brave Search
 * and returns verified website links, snippets, and optional images.
 */
export async function runWebSearchAgent({ query, category }) {
  const response = await searchWeb({ query, category });
  return {
    results: response.results,
    images: response.images,
    warning: response.available ? null : response.reason,
  };
}
