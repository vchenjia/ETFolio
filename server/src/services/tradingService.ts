import { z } from "zod";
import { InsufficientSharesError, InsufficientFundsError, NotFoundError, ValidationError } from "../utils/errors.js";
import { getLatestPrice } from "./marketDataService.js";
import mongoose, { HydratedDocument } from 'mongoose';
import Portfolio, { IPortfolio } from "../models/portfolio.model.js";
import Trade, { ITrade } from "../models/trade.model.js";
import { roundDecimals } from "../utils/money.js";

const SHARE_EPSILON = 1e-9;

const tradeReqSchema = z.object({
    ticker: z.string().trim().toUpperCase().min(1),
    quantity: z.number().positive(),
});

export function parseTradeReq(body: unknown) {
    const result = tradeReqSchema.safeParse(body);
    if (!result.success) {
        throw new ValidationError(result.error.issues[0]?.message ?? "Validation Error: Result was not succesfully retrieved");
    };
    return result.data;
}

export async function buyStock(userId: string, ticker: string, quantity: number) {
    const stockPrice = await getLatestPrice(ticker);
    const totalCost = roundDecimals(stockPrice * quantity);
    const session = await mongoose.startSession();
    try {
        return await session.withTransaction(async () => {
            const validPortfolio: HydratedDocument<IPortfolio> | null = await Portfolio.findOne({ userId }).session(session);
            if (!validPortfolio) { throw new NotFoundError(`Portfolio not found`); }
            if (validPortfolio.cash < totalCost) { throw new InsufficientFundsError(`Your portfolio has insufficient funds to buy the current amount of stocks`); }
            validPortfolio.cash = roundDecimals(validPortfolio.cash - totalCost);
            const existingPosition = validPortfolio.positions.find((p) => p.ticker === ticker);
            if (existingPosition) {
                const existingTotalCost = (existingPosition.averageCost * existingPosition.quantity);
                existingPosition.averageCost = (existingTotalCost + totalCost) / (existingPosition.quantity + quantity)
                existingPosition.quantity += quantity;
            } else {
                validPortfolio.positions.push({
                    ticker: ticker,
                    quantity: quantity,
                    averageCost: stockPrice,
                });
            }
            await validPortfolio.save({ session });
            const validTrade: HydratedDocument<ITrade> = new Trade({
                portfolioId: validPortfolio._id,
                ticker: ticker,
                quantity: quantity,
                price: stockPrice,
                side: 'buy',
            });
            await validTrade.save({ session });
            return validPortfolio;
        })
    } finally {
        await session.endSession();
    }
}

export async function sellStock(userId: string, ticker: string, quantity: number) {
    const stockPrice = await getLatestPrice(ticker);
    const proceeds = roundDecimals(stockPrice * quantity);
    const session = await mongoose.startSession();
    try {
        return await session.withTransaction(async () => {
            const validPortfolio: HydratedDocument<IPortfolio> | null = await Portfolio.findOne({ userId }).session(session);
            if (!validPortfolio) { throw new NotFoundError(`Portfolio not found`); }
            const positionIndex = validPortfolio.positions.findIndex((p) => p.ticker === ticker);
            const heldPosition = validPortfolio.positions[positionIndex];
            if (!heldPosition || heldPosition.quantity < quantity) { throw new InsufficientSharesError('Your portfolio has insufficient shares to sell'); }
            validPortfolio.cash = roundDecimals(validPortfolio.cash + proceeds);
            heldPosition.quantity -= quantity;
            if (heldPosition.quantity < SHARE_EPSILON) {
                validPortfolio.positions.splice(positionIndex, 1);
            }
            await validPortfolio.save({ session });
            const validTrade: HydratedDocument<ITrade> = new Trade({
                portfolioId: validPortfolio._id,
                ticker: ticker,
                quantity: quantity,
                price: stockPrice,
                side: 'sell',
            });
            await validTrade.save({ session });
            return validPortfolio;
        })
    } finally {
        await session.endSession();
    }
}

export async function getPortfolio(userId: string) { 
    const userPortfolio: HydratedDocument<IPortfolio> | null = await Portfolio.findOne({ userId });
    if (!userPortfolio) { throw new NotFoundError(`Portfolio not found`); }    
    return userPortfolio;
}