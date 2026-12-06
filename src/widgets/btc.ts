import { HudWidget } from "../types";

const API_URL = "https://api.coinbase.com/v2/prices/BTC-USD/spot"
interface CoinbaseSpotResponse {
    data: {
        base: string;
        currency: string;
        amount: string;
    };
}

let cachedContent: string | null = null;

export async function fetchPrice(): Promise<string> {
    try {
        const resp = await fetch(API_URL);

        if (!resp.ok) {
            throw new Error(`HTTP Error: ${resp.status}`);
        }

        const data: CoinbaseSpotResponse = await resp.json();
        const base = data.data.base;
        // const currency = data.data.currency;
        // const amount = data.data.amount;
        const rawPrice = Number(data.data.amount);

        const formattedPrice = rawPrice.toLocaleString("en-US", {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
        });

        cachedContent = `
            <div class="card-title">${base}</div>
            <div class="card-value">${formattedPrice}</div>
        `;

        return cachedContent;
    } catch (err) {
        console.error("Failed to fetch BTC price:", err);
        if (cachedContent !== null) {
            console.warn(`Serving: ${cachedContent} (stale)`);
            return cachedContent;
        }
        return "Failed to fetch";
    }
}

export const btcWidget: HudWidget = {
    id: "btc",
    title: "Bitcoin",
    refreshIntervalMs: 60*1000,
    fetchData: fetchPrice,
};
