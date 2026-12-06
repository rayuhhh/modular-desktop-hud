

export interface HudWidget {
    id: string; // Unique ID
    title: string; // Display header
    refreshIntervalMs: number; // How often it polls for new data
    fetchData: () => Promise<string>; // Async function returning HTML/text content
}

