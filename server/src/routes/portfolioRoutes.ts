import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { buy } from '../controllers/portfolioController.js';

const router = express.Router();

router.post('/buy', requireAuth, buy);

export default router