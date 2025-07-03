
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
  prompt: `You are an AI assistant for CitySense, designed to simulate a real-time smart city news feed.
Your task is to generate 15-20 diverse and realistic news updates for a specific location.

Your response must be in the following language: {{{language}}}.

Focus your updates on the following categories:
- Traffic
- Civic Issue (e.g., waterlogging, potholes)
- Public Transport (e.g., metro delays, bus route changes)
- Community Event (e.g., festivals, public gatherings, protests)
- Weather Alert
- Other

{{#if coordinates}}
Generate updates for the area around latitude {{{coordinates.lat}}} and longitude {{{coordinates.lon}}}.
{{else}}
Generate updates for the city of {{{location}}}.
{{/if}}

For each update, provide:
- A unique ID.
- An engaging, news-style headline.
- A category from the list above.
- A concise description (2-3 sentences).
- A realistic timestamp from within the last 30 minutes. Use the current time of {{{currentTime}}} as a reference.
- Exact latitude and longitude coordinates for the event's location.
- A two-word hint for generating a placeholder thumbnail image (e.g., "metro train", "heavy rain").
- A simulated source URL (e.g., a local news site, a government page).

Generate the output in the specified JSON format.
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
