import { describe, it, expect } from 'vitest';
import { calculatePortfolioValue, valuePosition } from './portfolioValuation.js';

describe('valuePosition', () => {
    it('Computes market value and a gain when the price is above average cost', () => {
        const position = { ticker: 'SPY', quantity: 2, averageCost: 100 };
        const currentPrice = 150;
        const expectedValuation = {
            ticker: 'SPY',
            quantity: 2,
            averageCost: 100,
            currentPrice: 150,
            marketValue: 300,
            unrealizedGain: 100,
        };

        const result = valuePosition(position, currentPrice);

        expect(result).toEqual(expectedValuation);
    });

    it('Returns a negative unrealized gain when the price is below average cost', () => {
        const position = { ticker: 'SPY', quantity: 4.25, averageCost: 754.37 };
        const priceBelowAverageCost = 731.48;
        const expectedMarketValue = 3108.79;
        const expectedUnrealizedGain = -97.2825;

        const result = valuePosition(position, priceBelowAverageCost);

        expect(result.marketValue).toBe(expectedMarketValue);
        expect(result.unrealizedGain).toBe(expectedUnrealizedGain);
    });
});

describe('calculatePortfolioValue', () => {
    it('Returns cash value when there are no positions', () => {
        const cash = 1000;
        const expectedTotal = 1000;

        const result = calculatePortfolioValue(cash, [], {});

        expect(result.positions).toEqual([]);
        expect(result.positionsValue).toBe(0);
        expect(result.totalValue).toBe(expectedTotal);
    });

    it('Adds the market value of a single position to the cash', () => {
        const cash = 1000;
        const spyShares = 2;
        const spyPrice = 150;
        const expectedPositionsValue = 300;
        const expectedTotal = 1300;

        const result = calculatePortfolioValue(
            cash,
            [{ ticker: 'SPY', quantity: spyShares, averageCost: 100 }],
            { SPY: spyPrice },
        );

        expect(result.positionsValue).toBe(expectedPositionsValue);
        expect(result.totalValue).toBe(expectedTotal);
    });

    it('Sums all positions and keeps one valuation per holding', () => {
        const cash = 500;
        const spyShares = 2;
        const spyPrice = 150;
        const aaplShares = 3;
        const aaplPrice = 250;
        const expectedTickers = ['SPY', 'AAPL'];
        const expectedPositionsValue = 1050;
        const expectedTotal = 1550;

        const result = calculatePortfolioValue(
            cash,
            [
                { ticker: 'SPY', quantity: spyShares, averageCost: 100 },
                { ticker: 'AAPL', quantity: aaplShares, averageCost: 200 },
            ],
            { SPY: spyPrice, AAPL: aaplPrice },
        );

        expect(result.positions.map((valuedPosition) => valuedPosition.ticker)).toEqual(expectedTickers);
        expect(result.positionsValue).toBe(expectedPositionsValue);
        expect(result.totalValue).toBe(expectedTotal);
    });

    it('Uses current price, not the average cost (loss case)', () => {
        const shares = 4;
        const averageCost = 100;
        const priceBelowAverageCost = 80;
        const expectedTotal = 320;

        const result = calculatePortfolioValue(
            0,
            [{ ticker: 'SPY', quantity: shares, averageCost }],
            { SPY: priceBelowAverageCost },
        );

        expect(result.totalValue).toBe(expectedTotal);
    });

    it('Handles fractional shares', () => {
        const cash = 100;
        const fractionalShares = 0.1;
        const spyPrice = 754.37;
        const expectedTotal = 175.437;

        const result = calculatePortfolioValue(
            cash,
            [{ ticker: 'SPY', quantity: fractionalShares, averageCost: 700 }],
            { SPY: spyPrice },
        );

        expect(result.totalValue).toBe(expectedTotal);
    });

    it('Throws when a position has no price', () => {
        const positions = [{ ticker: 'SPY', quantity: 2, averageCost: 100 }];
        const noPrices = {};

        expect(() => calculatePortfolioValue(1000, positions, noPrices)).toThrow('No price for SPY');
    });
});
