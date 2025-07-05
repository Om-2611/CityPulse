
'use server';

/**
 * @fileOverview Generates real-time city news updates using AI.
 *
 * - getCityUpdates - A function that fetches the latest city news.
 * - GetCityUpdatesInput - The input type for the getCityUpdates function.
 * - GetCityUpdatesOutput - The return type for the getCityUpdates function.
 */

import {ai} from '@/ai/genkit';
import { z } from 'genkit';
import { 
    GetCityUpdatesInputSchema, 
    GetCityUpdatesOutputSchema, 
    NewsUpdateSchema,
    type GetCityUpdatesInput, 
    type GetCityUpdatesOutput 
} from '../schemas/city-updates';

export type { GetCityUpdatesInput, GetCityUpdatesOutput };

// Define a "loose" version of the schema for the prompt, where items can be incomplete.
// This allows the AI to return partial results without causing a hard validation error.
const LooseNewsUpdateSchema = NewsUpdateSchema.deepPartial();
const LooseGetCityUpdatesOutputSchema = z.object({
    updates: z.array(LooseNewsUpdateSchema).describe('An array of realistic news updates.'),
});


export async function getCityUpdates(input: GetCityUpdatesInput): Promise<GetCityUpdatesOutput> {
  return getCityUpdatesFlow(input);
}

const getCityUpdatesPrompt = ai.definePrompt({
  name: 'getCityUpdatesPrompt',
  input: {schema: GetCityUpdatesInputSchema},
  // Use the loose schema here to avoid validation errors from the model
  output: {schema: LooseGetCityUpdatesOutputSchema},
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
- A specific location name (e.g., a street, neighborhood, or landmark).
- A realistic timestamp from within the last 30 minutes. Use the current time of {{{currentTime}}} as a reference.
- Exact latitude and longitude coordinates for the event's location.
- A two-word hint for generating a placeholder thumbnail image (e.g., "metro train", "heavy rain").
- A simulated source URL from a trusted Indian news outlet or government website (e.g., a local news site, a government page).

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
    try {
      const {output: looseOutput} = await getCityUpdatesPrompt(input);
      
      if (!looseOutput?.updates) {
          return { updates: [] };
      }
      
      // Filter out any incomplete updates returned by the model.
      // This makes the flow more resilient to model errors.
      const validUpdates = looseOutput.updates.filter(update => {
          return NewsUpdateSchema.safeParse(update).success;
      });

      return { updates: validUpdates as GetCityUpdatesOutput['updates'] };
    } catch (error) {
      console.error("Error fetching city updates from AI:", error);
      // Return an empty list of updates to prevent the app from crashing on service errors.
      return { updates: [] };
    }
  }
);
