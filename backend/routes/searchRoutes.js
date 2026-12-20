import { Router } from 'express';
import { runOrchestrator } from '../agents/orchestratorAgent.js';

const router = Router();

/**
 * POST /api/search
 * Expects { query, category } where category is 'All' or 'Images'.
 */
router.post('/search', async (req, res, next) => {
  try {
    const { query, category = 'All' } = req.body || {};
    const cleanQuery = typeof query === 'string' ? query.trim() : '';

    if (!cleanQuery) {
      return res.status(400).json({
        error: 'Please enter a search query.',
      });
    }

    const result = await runOrchestrator({
      query: cleanQuery,
      category,
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
