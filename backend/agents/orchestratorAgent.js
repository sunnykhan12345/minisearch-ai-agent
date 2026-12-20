import { runWebSearchAgent } from './webSearchAgent.js';
import { runResearchAgent } from './researchAgent.js';

/**
 * Orchestrator Agent:
 * 1. Calls the Web Search Agent for live websites (and images if category === 'Images').
 * 2. Passes those sources to the Research Agent to generate a cited AI answer.
 * 3. Returns one simple JSON object to the frontend.
 */
export async function runOrchestrator({ query, category = 'All' }) {
  const safeCategory = category === 'Images' ? 'Images' : 'All';
  const warnings = [];

  const webData = await runWebSearchAgent({ query, category: safeCategory });
  if (webData.warning) warnings.push(webData.warning);

  const researchData = await runResearchAgent({
    query,
    webResults: webData.results,
  });
  if (researchData.warning) warnings.push(researchData.warning);

  return {
    query,
    category: safeCategory,
    answer: {
      summary: researchData.summary,
      keyFacts: researchData.keyFacts,
      citations: researchData.citations,
      usedAI: researchData.usedAI,
    },
    results: webData.results,
    images: webData.images,
    relatedQuestions: researchData.relatedQuestions,
    warnings: [...new Set(warnings)],
  };
}
