'use server';

/**
 * @fileOverview Generates real-time city news updates using AI.
 *
 * - getCityUpdates - A function that fetches the latest city news.
 * - GetCityUpdatesInput - The input type for the getCityUpdates function.
 * - GetCityUpdatesOutput - The return type for the getCityUpdates function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const NewsUpdateSchema = z.object({
  id: z.string().describe('A unique identifier for the news update.'),
  title: z.string().describe('The headline of the news update.'),
  category: z.enum(['Public Transport', 'Environment', 'Community Event', 'Infrastructure', 'Other']).describe('The category of the news update.'),
  description: z.string().describe('A brief summary of the news update.'),
  timestamp: z.string().describe('The ISO 8601 timestamp when the event occurred or was reported.'),
  dataAiHint: z.string().describe('Two keywords for generating a placeholder thumbnail image, e.g., "metro train" or "plastic ban".'),
});

const GetCityUpdatesInputSchema = z.object({
  location: z.string().describe('The city for which to generate updates.'),
  currentTime: z.string().describe('The current ISO 8601 timestamp.'),
});

const GetCityUpdatesOutputSchema = z.object({
  updates: z.array(NewsUpdateSchema),
});

export type GetCityUpdatesInput = z.infer<typeof GetCityUpdatesInputSchema>;
export type GetCityUpdatesOutput = z.infer<typeof GetCityUpdatesOutputSchema>;

export async function getCityUpdates(input: GetCityUpdatesInput): Promise<GetCityUpdatesOutput> {
  return getCityUpdatesFlow(input);
}

const getCityUpdatesPrompt = ai.definePrompt({
  name: 'getCityUpdatesPrompt',
  input: {schema: GetCityUpdatesInputSchema},
  output: {schema: GetCityUpdatesOutputSchema},
  prompt: `You are an AI news correspondent for CitySense, a smart city platform for {{{location}}}.

  Your task is to generate 4-5 recent, realistic, and relevant news updates for the city based on the current time: {{{currentTime}}}.

  The news should cover various categories like Public Transport, Environment, Community Events, and Infrastructure.
  For each news update, provide a unique ID, a catchy title, a category, a short description, a realistic timestamp from the last few days, and a two-word hint for a thumbnail image.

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
    return output!;
  }
);
