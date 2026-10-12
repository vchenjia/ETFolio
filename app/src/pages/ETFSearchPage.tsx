import { useState, type SubmitEvent } from "react";
import axios from "axios";
import { searchStock } from "../api/etfServices";

export function ETFSearch() {
    const [error, setError] = useState<string | null>(null);
    const [stocksTicker, setStocksTicker] = useState('');
    const [multiplier, setMultiplier] = useState('');
    const [timespan, setTimespan] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [result, setResult] = useState<unknown>('');
    const handleSearch = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setResult(null);
        try {
            const data = await searchStock({
                stocksTicker,
                multiplier: multiplier || undefined,
                timespan: timespan || undefined,
                from: from || undefined,
                to: to || undefined,
            })
            setResult(data.stockData);
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setError(err.response?.data?.message ?? 'Something went wrong')
            } else {
                setError('Something went wrong')
            }
        }
    };

    return (
        <div>
            <h1>ETF Search</h1>
            <form onSubmit={handleSearch}>
                <input placeholder="Ticker (e.g. AAPL)" value={ stocksTicker } onChange={((e) => setStocksTicker(e.target.value))} />
                <input placeholder="Multiplier" value={ multiplier } onChange={((e) => setMultiplier(e.target.value))} />
                <input placeholder="Timespan (day, week...)" value={timespan} onChange={((e) => setTimespan(e.target.value))} />
                <input placeholder="From (YYYY-MM-DD)" value={from} onChange={((e) => setFrom(e.target.value))} />
                <input placeholder="To (YYYY-MM-DD)" value={to} onChange={((e) => setTo(e.target.value))} />
                <button type='submit'>Search</button>
            </form>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {result ? <pre>{JSON.stringify(result, null, 2)}</pre> : null}
        </div>
    );
};