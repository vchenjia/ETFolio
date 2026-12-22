import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { buy, sell, portfolio} from '../controllers/portfolioController.js';

const router = express.Router();

router.post('/buy', requireAuth, buy);
router.post('/sell', requireAuth, sell);
router.get('/', requireAuth, portfolio);

export default router