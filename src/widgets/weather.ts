import { HudWidget } from "../types";

// Use Open-Meteo API
// Dsm coordingates: or I guess maybe we do a look up instead of hard code
// ########### for now: Lat = 41.5868 long = -93.6250

// const API_URL = 'https://api.open-meteo.com/v1/forecast';

/** I Willllllllll put the status up here  */
const API_URL = new URL("https://api.open-meteo.com/v1/forecast");
API_URL.search = new URLSearchParams({
    latitude: "41.5868",
    longitude: "-93.6250",
    current: "temperature_2m,weather_code,wind_speed_10m",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
}).toString();



export const weatherWidget: HudWidget = {
    id: "weather",
    title: "Des Moines Weather",
    refreshIntervalMs: 15 * 60 * 1000,
    fetchData:fetchWeather,
};

interface OpenMeteoResponse {
    current: {
        temperature_2m: number;
        weather_code: number;
        wind_speed_10m: number;
    };
}

const WEATHER_CODES: Record<number, string> = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing Rime Fog",
    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",
    56: "Light Freezing Drizzle",
    57: "Dense Freezing Drizzle",
    61: "Slight Rain",
    63: "Rain",
    65: "Heavy Rain",
    66: "Light Freezing Rain",
    67: "Heavy Freezing Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    95: "Thunderstorm",
    96: "Thunderstorm With Slight Hail",
    97: "Heavy Thunderstorm",
    99: "Thunderstorm with Heavy Hail",
};

let cachedContent:string | null = null;

export async function fetchWeather(): Promise<string> {


    try {
        const resp = await fetch(API_URL);
        if (!resp.ok) {
            throw new Error(`HTTP error: ${resp.status}`);
        }
        const data: OpenMeteoResponse = await resp.json();
        console.log(data.current)
        const condition = WEATHER_CODES[data.current.weather_code] ?? "Unknown";
        const temp = Math.round(data.current.temperature_2m);
        const wind = Math.round(data.current.wind_speed_10m);

        cachedContent = `
            <div class="card-title">Des Moines</div>
            <div class="card-value">${temp}°F</div
            <div class="card-sub">${condition} • ${wind} mph</div>
        `;
                        // ${temp}°F | ${condition} | (${wind} mph)`;
        console.log(cachedContent);

        return cachedContent
    } catch (error) {
        
        console.error("Failed to fetch weather:", error);
        if (cachedContent !== null) {
            console.warn(`Serving: ${cachedContent} (stale)`);
            return cachedContent;
        }
        return "Failed to fetch";
    }
}