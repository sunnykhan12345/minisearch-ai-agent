import { detectIntent } from '../utils/intentDetector.js';
import { formatSearchResponse } from '../utils/resultFormatter.js';
import { runWebSearchAgent } from './webSearchAgent.js';
import { runResearchAgent } from './researchAgent.js';
import { runVideoAgent } from './videoAgent.js';
import { runWeatherAgent } from './weatherAgent.js';
import { runLocalSearchAgent } from './localSearchAgent.js';
import { runRecommendationAgent } from './recommendationAgent.js';

/**
 * Main Orchestrator Agent:
 * 1. Detects intent and chooses only the relevant specialized agents.
 * 2. Runs selected retrieval agents in parallel.
 * 3. Passes real results to Research & Recommendation agents.
 * 4. Returns a unified, citation-backed JSON payload.
 */
export async function runOrchestrator({ query, category = 'All', location = null }) {
  const { intent, agents, extractedLocation } = detectIntent(query, category);
  const warnings = [];

  let webResults = [];
  let images = [];
  let videos = [];
  let places = [];
  let weather = null;
  let needsLocation = false;
  let weatherSummary = '';

  // Step 1: Run only the selected data-retrieval agents in parallel.
  const retrievalTasks = [];

  if (agents.includes('webSearch')) {
    retrievalTasks.push(
      runWebSearchAgent({ query, category }).then((res) => {
        webResults = res.results;
        images = res.images;
        if (res.warning) warnings.push(res.warning);
      })
    );
  }

  if (agents.includes('video')) {
    retrievalTasks.push(
      runVideoAgent({ query }).then((res) => {
        videos = res.videos;
        if (res.warning) warnings.push(res.warning);
      })
    );
  }

  if (agents.includes('weather')) {
    retrievalTasks.push(
      runWeatherAgent({ city: extractedLocation, location }).then((res) => {
        weather = res.weather;
        weatherSummary = res.summary;
        needsLocation = res.needsLocation;
        if (res.warning) warnings.push(res.warning);
      })
    );
  }

  if (agents.includes('localSearch')) {
    retrievalTasks.push(
      runLocalSearchAgent({
        query,
        extractedCity: extractedLocation,
        location,
      }).then((res) => {
        places = res.places;
        needsLocation = res.needsLocation;
        if (res.warning) warnings.push(res.warning);
      })
    );
  }

  await Promise.allSettled(retrievalTasks);

  // If localSearch returned 0 places (e.g., GOOGLE_PLACES_API_KEY not set) and we have a location/query,
  // fall back to Web Search so the user still receives verified web results and an AI summary.
  if (intent === 'local' && !needsLocation && places.length === 0 && !agents.includes('webSearch')) {
    const citySuffix =
      location?.city && !query.toLowerCase().includes(location.city.toLowerCase())
        ? ` in ${location.city}`
        : '';
    const webFallback = await runWebSearchAgent({
      query: `${query.replace(/\bnear me\b/gi, '').trim()}${citySuffix}`,
      category: 'All',
    });
    webResults = webFallback.results;
    if (webFallback.warning) warnings.push(webFallback.warning);
  }

  // Weather-only queries return directly from Open-Meteo without extra LLM/search calls.
  if (intent === 'weather') {
    return formatSearchResponse({
      query,
      category,
      intent,
      agentsUsed: agents,
      answer: {
        summary: weatherSummary,
        citations: weather
          ? [{ index: 1, title: 'Open-Meteo Weather API', url: weather.sourceUrl, source: 'open-meteo.com' }]
          : [],
        keyFacts: weather
          ? weather.forecast.map(
              (day) => `${day.date}: ${day.condition} (${day.tempMin}°C – ${day.tempMax}°C)`
            )
          : [],
        usedAI: false,
      },
      weather,
      relatedQuestions: [
        `7-day forecast for ${weather?.location || extractedLocation || 'my city'}`,
        `Best time to go outside in ${weather?.location || extractedLocation || 'my city'}`,
      ],
      warnings: [...new Set(warnings)],
      needsLocation,
    });
  }

  // Step 2: Run Research & Recommendation agents only if selected and data is ready.
  let answer = {
    summary: needsLocation
      ? 'Share your location or enter a city name to search nearby places.'
      : '',
    citations: [],
    keyFacts: [],
    disagreements: '',
    usedAI: false,
  };
  let relatedQuestions = [];
  let recommendations = [];

  if (!needsLocation) {
    const synthesisTasks = [];

    if (agents.includes('research')) {
      synthesisTasks.push(
        runResearchAgent({ query, webResults, places }).then((res) => {
          answer = {
            summary: res.summary,
            citations: res.citations,
            keyFacts: res.keyFacts,
            disagreements: res.disagreements,
            usedAI: res.usedAI,
          };
          relatedQuestions = res.relatedQuestions;
          if (res.warning) warnings.push(res.warning);
        })
      );
    }

    if (agents.includes('recommendation')) {
      synthesisTasks.push(
        runRecommendationAgent({ query, webResults, places }).then((res) => {
          recommendations = res.recommendations;
          if (res.warning) warnings.push(res.warning);
        })
      );
    }

    await Promise.allSettled(synthesisTasks);
  }

  return formatSearchResponse({
    query,
    category,
    intent,
    agentsUsed: agents,
    answer,
    results: webResults,
    images,
    videos,
    places,
    weather,
    recommendations,
    relatedQuestions,
    warnings: [...new Set(warnings)],
    needsLocation,
  });
}
