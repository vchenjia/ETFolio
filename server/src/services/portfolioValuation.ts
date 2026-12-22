import type { IPosition } from '../models/portfolio.model.js';
import { roundDecimals } from '../utils/money.js';

export function calculatePortfolioValue(cash: number, positions: IPosition[], prices: Record<string, number>) {
    let totalValue: number = 0;
    for (const position of positions) {
        const quantity = position.quantity;
        const price = prices[position.ticker];
        if (price === undefined) { 
            throw new Error(`No price for ${position.ticker}`);
        }
        totalValue += quantity * price;
    }
    totalValue = roundDecimals(totalValue + cash);
    return totalValue;
}
