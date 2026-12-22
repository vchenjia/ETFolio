import { type Request, type Response } from 'express';
import { buyStock, parseTradeReq, sellStock, getPortfolio } from '../services/tradingService.js';
import { getLatestPrices } from '../services/marketDataService.js';
import { calculatePortfolioValue } from '../services/portfolioValuation.js';


export async function buy(req: Request, res: Response) {
    const { ticker, quantity } = parseTradeReq(req.body);
    const updatedPortfolio = await buyStock(req.user.id, ticker, quantity);
    res.status(200).json({ message: "Purchased successfully", updatedPortfolio });
};

export async function sell(req: Request, res: Response) {
    const { ticker, quantity } = parseTradeReq(req.body);
    const updatedPortfolio = await sellStock(req.user.id, ticker, quantity);
    res.status(200).json({ message: "Sold successfully", updatedPortfolio });
}

export async function portfolio(req: Request, res: Response) {
    const userPortfolio = await getPortfolio(req.user.id);
    const prices = await getLatestPrices(userPortfolio.positions.map((p) => p.ticker));
    const valuation = calculatePortfolioValue(userPortfolio.cash, userPortfolio.positions, prices);
    res.status(200).json({ message: "Portfolio Retrieved", userPortfolio, valuation });
}

