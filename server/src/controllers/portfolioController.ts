import { type Request, type Response } from 'express';
import { buyStock, parseTradeReq } from '../services/tradingService.js';


export async function buy(req: Request, res: Response) {
    const { ticker, quantity } = parseTradeReq(req.body);
    const updatedPortfolio = await buyStock(req.user.id, ticker, quantity);
    res.status(200).json({ message: "Purchase successful", updatedPortfolio });
};
