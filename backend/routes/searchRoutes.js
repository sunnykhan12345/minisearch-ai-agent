import { Router } from 'express';
import { runOrchestrator } from '../agents/orchestratorAgent.js';

const router = Router();

/**
 * POST /api/search
 * Accepts { query, category, location } and routes through the Multi-Agent Orchestrator.
 */
router.post('/search', async (req, res, next) => {
  try {
    const { query, category = 'All', location = null } = req.body || {};
    const cleanQuery = typeof query === 'string' ? query.trim() : '';

    if (!cleanQuery) {
      return res.status(400).json({
        error: 'Please provide a non-empty search query.',
      });
    }

    const result = await runOrchestrator({
      query: cleanQuery,
      category,
      location,
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
