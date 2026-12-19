/**
 * Searches the web using Tavily (TAVILY_API_KEY) or Brave Search (BRAVE_SEARCH_API_KEY).
 * Never invents URLs or snippets when API keys are missing.
 */
export async function searchWeb({ query, category = 'All', maxResults = 6 }) {
  const tavilyKey = process.env.TAVILY_API_KEY?.trim();
  const braveKey = process.env.BRAVE_SEARCH_API_KEY?.trim();

  if (tavilyKey) {
    return searchWithTavily({ apiKey: tavilyKey, query, category, maxResults });
  }

  if (braveKey) {
    return searchWithBrave({ apiKey: braveKey, query, category, maxResults });
  }

  return {
    available: false,
    provider: null,
    results: [],
    images: [],
    reason:
      'No web search key configured. Add TAVILY_API_KEY or BRAVE_SEARCH_API_KEY in backend/.env.',
  };
}

async function searchWithTavily({ apiKey, query, category, maxResults }) {
  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        topic: category === 'News' ? 'news' : 'general',
        max_results: maxResults,
        include_images: category === 'Images',
        include_answer: false,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        available: false,
        provider: 'tavily',
        results: [],
        images: [],
        reason: data.detail || data.error || `Tavily search failed (${response.status}).`,
      };
    }

    const results = (data.results || []).map((item, idx) => ({
      index: idx + 1,
      title: item.title || item.url,
      url: item.url,
      snippet: cleanSnippet(item.content || ''),
      source: safeHostname(item.url),
      publishedDate: item.published_date || null,
    }));

    const images = (data.images || []).map((img) =>
      typeof img === 'string'
        ? { url: img, title: query, sourceUrl: img }
        : { url: img.url, title: img.description || query, sourceUrl: img.url }
    );

    return {
      available: true,
      provider: 'tavily',
      results,
      images,
      reason: null,
    };
  } catch (err) {
    return {
      available: false,
      provider: 'tavily',
      results: [],
      images: [],
      reason: `Tavily request failed: ${err.message}`,
    };
  }
}

async function searchWithBrave({ apiKey, query, category, maxResults }) {
  try {
    const endpoint =
      category === 'News'
        ? 'https://api.search.brave.com/res/v1/news/search'
        : category === 'Images'
          ? 'https://api.search.brave.com/res/v1/images/search'
          : 'https://api.search.brave.com/res/v1/web/search';

    const url = new URL(endpoint);
    url.searchParams.set('q', query);
    url.searchParams.set('count', String(maxResults));

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Subscription-Token': apiKey,
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        available: false,
        provider: 'brave',
        results: [],
        images: [],
        reason: data.message || `Brave Search failed (${response.status}).`,
      };
    }

    if (category === 'Images') {
      const images = (data.results || []).map((item) => ({
        url: item.properties?.url || item.thumbnail?.src,
        thumbnail: item.thumbnail?.src || item.properties?.url,
        title: item.title || query,
        sourceUrl: item.url,
      }));
      return {
        available: true,
        provider: 'brave',
        results: [],
        images: images.filter((img) => Boolean(img.url)),
        reason: null,
      };
    }

    const rawItems =
      category === 'News' ? data.results || [] : data.web?.results || [];

    const results = rawItems.map((item, idx) => ({
      index: idx + 1,
      title: item.title || item.url,
      url: item.url,
      snippet: item.description || '',
      source: safeHostname(item.url),
      publishedDate: item.age || item.page_age || null,
    }));

    return {
      available: true,
      provider: 'brave',
      results,
      images: [],
      reason: null,
    };
  } catch (err) {
    return {
      available: false,
      provider: 'brave',
      results: [],
      images: [],
      reason: `Brave Search request failed: ${err.message}`,
    };
  }
}

function cleanSnippet(text) {
  return String(text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\|[-:\s]+\|/g, ' ')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeHostname(urlString) {
  try {
    return new URL(urlString).hostname.replace(/^www\./, '');
  } catch {
    return urlString;
  }
}
