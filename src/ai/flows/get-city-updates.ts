
'use server';

/**
 * @fileOverview Generates real-time city news updates using AI.
 *
 * - getCityUpdates - A function that fetches the latest city news.
 * - GetCityUpdatesInput - The input type for the getCityUpdates function.
 * - GetCityUpdatesOutput - The return type for the getCityUpdates function.
 */

import {ai} from '@/ai/genkit';
import { 
    GetCityUpdatesInputSchema, 
    GetCityUpdatesOutputSchema, 
    type GetCityUpdatesInput, 
    type GetCityUpdatesOutput 
} from '../schemas/city-updates';

export type { GetCityUpdatesInput, GetCityUpdatesOutput };

export async function getCityUpdates(input: GetCityUpdatesInput): Promise<GetCityUpdatesOutput> {
  return getCityUpdatesFlow(input);
}

const getCityUpdatesPrompt = ai.definePrompt({
  name: 'getCityUpdatesPrompt',
  input: {schema: GetCityUpdatesInputSchema},
  output: {schema: GetCityUpdatesOutputSchema},
  prompt: `You are an AI news correspondent for CitySense, a smart city platform. Your role is to simulate the aggregation of information from various sources to provide comprehensive city updates.

  Your task is to generate 15-20 recent, realistic, and highly localized news updates based on the current time: {{{currentTime}}}.

  The news updates must be in the following language: {{{language}}}.

  **Data Sources to Simulate:**
  When generating updates, act as if you are pulling data from the following sources:
  - Official government websites for civic announcements and traffic advisories (e.g., local police traffic page, municipal corporation site).
  - Event platform websites for public gatherings, festivals, and concerts (e.g., BookMyShow, an official city events portal).
  - Social media for real-time, user-reported incidents like traffic jams or local issues (e.g., X/Twitter, public Facebook groups).
  - Weather forecasting websites for alerts on conditions impacting the city (e.g., IMD, AccuWeather).

  **Topics and Categories to Cover:**
  Your updates should focus on the following key areas of public importance, using the specified categories:
  - **Category: 'Traffic'**: Report on major slowdowns, accidents, road closures, or diversions.
  - **Category: 'Civic Issue'**: Cover local problems like potholes, waterlogging, power outages, or waste management issues.
  - **Category: 'Public Transport'**: Include updates on train/metro delays, bus route changes, or service disruptions.
  - **Category: 'Community Event'**: Announce upcoming or ongoing public events, festivals, protests, or community gatherings.
  - **Category: 'Weather Alert'**: Provide warnings about heavy rain, heatwaves, or other significant weather events affecting daily life.
  - **Category: 'Other'**: For any other relevant public information.

  {{#if coordinates}}
  The news should be for the specific neighborhood or district located at latitude {{{coordinates.lat}}} and longitude {{{coordinates.lon}}}. Be as specific as possible about the location in your news reports. For each update, generate precise latitude and longitude coordinates for the event's location, very close to the user's provided coordinates.
  {{else}}
  The news should be for various neighborhoods within the city of {{{location}}}. For each update, generate precise latitude and longitude coordinates for the event's location within {{{location}}}.
  {{/if}}

  For each news update, provide a unique ID, a catchy title, a relevant category from the list above, a short description mentioning specific local landmarks or streets, a realistic timestamp from the last few days, precise coordinates (latitude and longitude), a two-word hint for a thumbnail image, and a realistic but simulated source URL from where the news was supposedly sourced.

  Generate the output in the format specified.
  `,
});

const getCityUpdatesFlow = ai.defineFlow(
  {
    name: 'getCityUpdatesFlow',
    inputSchema: GetCityUpdatesInputSchema,
    outputSchema: GetCityUpdatesOutputSchema,
  },
  async input => {
    const {output} = await getCityUpdatesPrompt(input);
    if (!output?.updates) {
        return { updates: [] };
    }
    return output;
  }
);
