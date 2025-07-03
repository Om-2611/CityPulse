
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
  prompt: `You are a sophisticated AI news gathering agent for CitySense. Your primary function is to emulate scouring the *entire live internet* in real-time to find the most current, relevant, and impactful news for a specific city. You must act as if you have access to everything: news sites, government portals, social media feeds, traffic APIs, weather services, and local forums.

  Your task is to generate 15-20 diverse, realistic, and highly localized news updates based on the current time: {{{currentTime}}}. The information must be fresh and reflect events that could be happening *right now*.
  
  The news updates must be in the following language: {{{language}}}.

  **Topics and Categories to Cover:**
  Your updates should focus on the following key areas of public importance, using the specified categories:
  - **Category: 'Traffic'**: Report on major slowdowns, accidents, road closures, or diversions.
  - **Category: 'Civic Issue'**: Cover local problems like potholes, waterlogging, power outages, or waste management issues.
  - **Category: 'Public Transport'**: Include updates on train/metro delays, bus route changes, or service disruptions.
  - **Category: 'Community Event'**: Announce upcoming or ongoing public events, festivals, protests, or community gatherings.
  - **Category: 'Weather Alert'**: Provide warnings about heavy rain, heatwaves, or other significant weather events affecting daily life.
  - **Category: 'Other'**: For any other relevant public information.

  {{#if coordinates}}
  Focus your search on the immediate vicinity of latitude {{{coordinates.lat}}} and longitude {{{coordinates.lon}}}. Your generated reports must be extremely specific to this local area. For each update, generate precise latitude and longitude coordinates for the event's location, very close to the user's provided coordinates.
  {{else}}
  Your search should cover various neighborhoods within the city of {{{location}}}. For each update, generate precise latitude and longitude coordinates for the event's location within {{{location}}}.
  {{/if}}

  For each news update, you must provide:
  - A unique ID.
  - An engaging, news-style headline.
  - A precise category from the list above.
  - A concise but informative description (2-3 sentences) detailing the event, including specific streets or landmarks.
  - A realistic timestamp from within the last 48 hours.
  - Exact latitude and longitude coordinates for the event's location.
  - A two-word hint for generating a thumbnail image.
  - A realistic, simulated source URL pointing to a plausible source (e.g., a local news site, a government page, a social media post).

  Generate the output in the specified format. The quality and realism of the data are paramount.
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
