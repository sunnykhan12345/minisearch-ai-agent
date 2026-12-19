/**
 * Normalizes agent outputs into one consistent JSON shape for the frontend.
 * Never fabricates missing fields or fake sources.
 */
export function formatSearchResponse({
  query,
  category,
  intent,
  agentsUsed,
  answer,
  results = [],
  images = [],
  videos = [],
  places = [],
  weather = null,
  recommendations = [],
  relatedQuestions = [],
  warnings = [],
  needsLocation = false,
}) {
  return {
    query,
    category,
    intent,
    agentsUsed,
    status: 'ok',
    answer: {
      summary: answer?.summary || '',
      citations: answer?.citations || [],
      keyFacts: answer?.keyFacts || [],
      disagreements: answer?.disagreements || '',
      usedAI: Boolean(answer?.usedAI),
    },
    results,
    images,
    videos,
    places,
    weather,
    recommendations,
    relatedQuestions,
    warnings: warnings.filter(Boolean),
    needsLocation,
  };
}
