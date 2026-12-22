import { restClient, GetStocksAggregatesTimespanEnum } from "@massive.com/client-js";
import { getRedis } from "../config/redis.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";

let rest: ReturnType<typeof restClient> | undefined;

export function getClient() {
    if (!rest) {
        const apiKey = process.env.MASSIVE_API_KEY;
        if (!apiKey) { throw new Error('Missing API Key') };
        rest = restClient(apiKey, 'https://api.massive.com');
    }
    return rest;
}

function getFormattedDate(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export interface AggregateParams {
    stocksTicker: string;
    multiplier?: number | undefined;
    timespan?: GetStocksAggregatesTimespanEnum | undefined;
    from?: string | undefined;
    to?: string | undefined;
};

const DEFAULT_AGGREGATE_PARAMS = {
    multiplier: 1,
    timespan: GetStocksAggregatesTimespanEnum.Day,
};

function parseOptionalNumber(value: string | undefined): number | undefined {
    if (value === undefined) return undefined;
    const n = Number(value);
    if (Number.isNaN(n)) {
        throw new ValidationError('multiplier must be a number');
    }
    return n;
}

export function parseAggregateParams(query: {
    stocksTicker?: string;
    multiplier?: string;
    timespan?: string;
    from?: string;
    to?: string;
}): AggregateParams {
    const { stocksTicker, multiplier, timespan, from, to } = query;
    if (!stocksTicker) {
        throw new ValidationError('stocksTicker is required');
    }
    const TimeSpanValues = Object.values(GetStocksAggregatesTimespanEnum);
    if (timespan !== undefined && !TimeSpanValues.includes(timespan as GetStocksAggregatesTimespanEnum)) {
        throw new ValidationError(`Invalid timespan: ${timespan}`);
    }

    return {
        stocksTicker,
        multiplier: parseOptionalNumber(multiplier),
        timespan: timespan as GetStocksAggregatesTimespanEnum | undefined,
        from,
        to,
    };
}

const STOCK_CACHE_TTL_SECONDS = 300

export function getCacheKey(params: Required<AggregateParams>) {
    const { stocksTicker, multiplier, timespan, from, to } = params;
    return `stock:${stocksTicker}:${multiplier}:${timespan}:${from}:${to}`
}

export async function getStock(params: AggregateParams) {
    const rest = getClient();
    const newParams = {
        stocksTicker: params.stocksTicker,
        multiplier: params.multiplier ?? DEFAULT_AGGREGATE_PARAMS.multiplier,
        timespan: params.timespan ?? DEFAULT_AGGREGATE_PARAMS.timespan,
        from: params.from ?? getFormattedDate(1),
        to: params.to ?? getFormattedDate(),
    };
    const cacheKey = getCacheKey(newParams);
    const cached = await getRedis().get(cacheKey);
    if (cached !== null) {
        return JSON.parse(cached);
    }
    const response = await rest.getStocksAggregates(newParams);
    await getRedis().set(cacheKey, JSON.stringify(response), 'EX', STOCK_CACHE_TTL_SECONDS)
    return response;
}

export async function getLatestPrice(ticker: string): Promise<number> {
    const stockInfo = await getStock({ stocksTicker: ticker, from: getFormattedDate(7) });
    const latestBar = stockInfo.results?.at(-1);
    if (!latestBar) { throw new NotFoundError(`No price data for ${ticker}`); }
    return latestBar.c;
}

export async function getLatestPrices(tickers: string[]): Promise<Record<string, number>> {
    const tickerPricePair = await Promise.all(tickers.map(async (ticker): Promise<[string, number]> => [ticker, await getLatestPrice(ticker)]));
    const portfolioPrices = Object.fromEntries(tickerPricePair);
    return portfolioPrices;
};