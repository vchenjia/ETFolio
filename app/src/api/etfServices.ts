import { api } from '../api/axios';

export interface stockSearchParams {
    stocksTicker: string;
    multiplier?: string;
    timespan?: string;
    from?: string;
    to?: string;
}

export async function searchStock(params: stockSearchParams) {
    const response = await api.get('/api/etf/search', { params });
    return response.data;
}