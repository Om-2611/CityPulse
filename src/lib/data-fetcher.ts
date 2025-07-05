
import { getCityUpdates } from '@/ai/flows/get-city-updates';

const REFRESH_COOLDOWN = 60 * 1000; // 1 minute to prevent rapid refreshes
const NEWS_UPDATES_KEY = 'citysense_news_updates';
const LAST_REFRESH_KEY = 'citysense_last_refresh';

type RefreshParams = {
    location?: string;
    coordinates?: { lat: number; lon: number };
    language: string;
}

/**
 * Fetches new news updates from the AI, stores them in localStorage,
 * and dispatches an event to notify the application.
 * Includes a cooldown mechanism to prevent excessive API calls.
 * @returns {Promise<boolean>} - True if a refresh was performed, false otherwise.
 */
export async function refreshNewsUpdates(params: RefreshParams): Promise<boolean> {
    const lastRefresh = localStorage.getItem(LAST_REFRESH_KEY);
    if (lastRefresh && Date.now() - parseInt(lastRefresh, 10) < REFRESH_COOLDOWN) {
        console.log("Skipping news refresh due to cooldown.");
        return false;
    }

    console.log("Performing news refresh for:", params.location || params.coordinates);
    try {
        const aiResponse = await getCityUpdates({ 
            ...params, 
            currentTime: new Date().toISOString() 
        });
        
        localStorage.setItem(LAST_REFRESH_KEY, Date.now().toString());

        if (aiResponse.updates && aiResponse.updates.length > 0) {
            localStorage.setItem(NEWS_UPDATES_KEY, JSON.stringify(aiResponse.updates));
            window.dispatchEvent(new CustomEvent('news-updated'));
            console.log("News updates refreshed and event dispatched.");
            return true;
        }
        
        return false;
    } catch (error) {
        console.error("Failed to refresh news updates:", error);
        return false;
    }
}
