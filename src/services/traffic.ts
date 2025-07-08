
'use server';

/**
 * @fileOverview A mock service to simulate fetching real-time traffic data.
 */

interface TrafficConditions {
    status: string;
    details: string;
}

/**
 * Simulates fetching traffic conditions for a given location.
 * In a real-world application, this would call an external Traffic API.
 * @param location - The location to check traffic for.
 * @returns A promise that resolves with the simulated traffic conditions.
 */
export async function getTrafficConditions(location: string): Promise<TrafficConditions> {
    console.log(`[Traffic Service] Fetching simulated traffic for: ${location}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Return mock data based on keywords in the location
    if (location.toLowerCase().includes('silk board')) {
        return {
            status: 'Heavy',
            details: 'Major congestion reported at the Silk Board junction due to a vehicle breakdown. Expected delay of 30-45 minutes.'
        };
    }
    if (location.toLowerCase().includes('marathahalli')) {
         return {
            status: 'Moderate',
            details: 'Slow-moving traffic on the Outer Ring Road near Marathahalli due to evening rush hour. Delays of 15-20 minutes are expected.'
        };
    }
    
    return {
        status: 'Light',
        details: 'Traffic is flowing smoothly in this area with no major disruptions reported.'
    };
}
