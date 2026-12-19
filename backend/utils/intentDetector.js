/**
 * Extracts a city or location phrase from a weather or local query when present.
 * Returns null if the query asks "near me" without an explicit city.
 */
export function extractLocationFromQuery(query) {
  const cleaned = query.trim();

  if (/\bnear me\b|\bnearby\b|\baround me\b/i.test(cleaned)) {
    return null;
  }

  const inMatch = cleaned.match(
    /\b(?:in|at|for|around|near)\s+([a-zA-Z][a-zA-Z\s.-]{1,40}?)(?:\?|$|,|\s+(?:today|tomorrow|forecast|weather|now|this week))/i
  );
  if (inMatch?.[1]) {
    return inMatch[1].trim();
  }

  const trailingMatch = cleaned.match(
    /\b(?:in|at|near)\s+([a-zA-Z][a-zA-Z\s.-]{1,40})[?.!]*$/i
  );
  if (trailingMatch?.[1]) {
    return trailingMatch[1].trim();
  }

  return null;
}

/**
 * Detects the search intent and selects only the relevant agents to run.
 * Keeps routing deterministic, fast, and easy to inspect.
 */
export function detectIntent(query, category = 'All') {
  const q = query.toLowerCase();

  const isWeather =
    /\b(weather|temperature|forecast|rain|humidity|wind|sunny|cloudy|climate today)\b/i.test(
      q
    );

  const isLocal =
    category === 'Places' ||
    /\b(near me|nearby|restaurants?|cafes?|coffee shops?|hotels?|hospitals?|pharmacies?|gyms?|study spots?|places to eat|best .+ in )\b/i.test(
      q
    );

  const isNews =
    category === 'News' ||
    /\b(latest news|breaking news|headlines|ai news|recent news|news today)\b/i.test(q);

  const isComparison =
    /\b(best|top|compare|comparison|vs\.?|versus|pros and cons|which .+ should i|recommend)\b/i.test(
      q
    ) && !isLocal;

  const isCricketOrSports =
    /\b(cricket|cricketer|ipl|psl|odi|t20|test match|batsman|bowler|football|soccer|match highlights|highlights)\b/i.test(
      q
    );

  const isVideoIntent =
    category === 'Videos' ||
    isCricketOrSports ||
    /\b(video|youtube|watch|tutorial|lecture|explain visually|highlights)\b/i.test(q);

  if (isWeather && !isLocal && category === 'All') {
    return {
      intent: 'weather',
      agents: ['weather'],
      extractedLocation: extractLocationFromQuery(query),
    };
  }

  if (isLocal) {
    return {
      intent: 'local',
      agents: ['localSearch', 'research', 'recommendation'],
      extractedLocation: extractLocationFromQuery(query),
    };
  }

  if (isNews) {
    return {
      intent: 'news',
      agents: ['webSearch', 'research'],
      extractedLocation: null,
    };
  }

  if (category === 'Videos') {
    return {
      intent: 'video',
      agents: ['video', 'webSearch', 'research'],
      extractedLocation: null,
    };
  }

  if (isCricketOrSports || isVideoIntent) {
    return {
      intent: 'media_and_research',
      agents: ['webSearch', 'research', 'video'],
      extractedLocation: null,
    };
  }

  if (isComparison) {
    return {
      intent: 'comparison',
      agents: ['webSearch', 'research', 'recommendation'],
      extractedLocation: null,
    };
  }

  return {
    intent: 'general',
    agents: ['webSearch', 'research', 'recommendation'],
    extractedLocation: null,
  };
}
