import type { IPosition } from '../models/portfolio.model.js';
import { roundDecimals } from '../utils/money.js';

export function valuePosition(position: IPosition, currentPrice: number) {
    const { ticker, quantity, averageCost } = position;
    const marketValue = roundDecimals(quantity * currentPrice);
    const unrealizedGain = roundDecimals(marketValue - (quantity * averageCost));
    return { ticker, quantity, averageCost, currentPrice, marketValue, unrealizedGain };
}

export function calculatePortfolioValue(cash: number, positions: IPosition[], prices: Record<string, number>) {
    const valuedPositions = positions.map((position) => {
        const price = prices[position.ticker];
        if (price === undefined) { throw new Error(`No price for ${position.ticker}`); }
        return valuePosition(position, price);
    });
    let positionsValue = 0;
    for (const valuedPosition of valuedPositions) { 
        positionsValue += valuedPosition.marketValue;
    }
    const totalValue = roundDecimals(positionsValue + cash);
    return {positions: valuedPositions, positionsValue: roundDecimals(positionsValue), totalValue};
}