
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

const NewsUpdateSchema = z.object({
  id: z.string().describe('A unique identifier for the news update.'),
  title: z.string().describe('The headline of the news update.'),
  category: z.enum(['Traffic', 'Civic Issue', 'Public Transport', 'Community Event', 'Weather Alert', 'Other']).describe('The category of the news update.'),
  description: z.string().describe('A brief summary of the news update.'),
  timestamp: z.string().describe('The ISO 8601 timestamp when the event occurred or was reported.'),
  dataAiHint: z.string().describe('Two keywords for generating a placeholder thumbnail image, e.g., "metro train" or "plastic ban".'),
  imageUrl: z.string().describe('A data URI of a generated image for the news update.').optional(),
  coordinates: z.object({
    lat: z.number().describe('The latitude of the event location.'),
    lon: z.number().describe('The longitude of the event location.')
  }).describe('The geographic coordinates of the event.'),
});

const GetCityUpdatesInputSchema = z.object({
    location: z.string().describe('The city for which to generate updates.').optional(),
    coordinates: z.object({
        lat: z.number(),
        lon: z.number()
    }).describe('The geographic coordinates to generate updates for.').optional(),
    currentTime: z.string().describe('The current ISO 8601 timestamp.'),
    language: z.string().describe('The language for the news updates (e.g., "English", "Hindi", "Telugu").'),
}).refine(data => data.location || data.coordinates, {
    message: 'Either location or coordinates must be provided.',
});

const GetCityUpdatesPromptOutputSchema = z.object({
    updates: z.array(NewsUpdateSchema.omit({imageUrl: true})),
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
  output: {schema: GetCityUpdatesPromptOutputSchema},
  prompt: `You are an AI news correspondent for CitySense, a smart city platform. Your role is to simulate the aggregation of information from various sources to provide comprehensive city updates.

  Your task is to generate 10-12 recent, realistic, and highly localized news updates based on the current time: {{{currentTime}}}.

  The news updates must be in the following language: {{{language}}}.

  **Data Sources to Simulate:**
  When generating updates, act as if you are pulling data from the following sources:
  - Official government websites for civic announcements and traffic advisories.
  - Event platform websites for public gatherings, festivals, and concerts.
  - Social media for real-time, user-reported incidents like traffic jams or local issues.
  - Weather forecasting websites for alerts on conditions impacting the city.

  **Topics and Categories to Cover:**
  Your updates should focus on the following key areas of public importance, using the specified categories:
  - **Category: 'Traffic'**: Report on major slowdowns, accidents, road closures, or diversions.
  - **Category: 'Civic Issue'**: Cover local problems like potholes, waterlogging, power outages, or waste management issues.
  - **Category: 'Public Transport'**: Include updates on train delays, bus route changes, or metro service disruptions.
  - **Category: 'Community Event'**: Announce upcoming or ongoing public events, festivals, protests, or community gatherings.
  - **Category: 'Weather Alert'**: Provide warnings about heavy rain, heatwaves, or other significant weather events affecting daily life.
  - **Category: 'Other'**: For any other relevant public information.

  {{#if coordinates}}
  The news should be for the specific neighborhood or district located at latitude {{{coordinates.lat}}} and longitude {{{coordinates.lon}}}. Be as specific as possible about the location in your news reports. For each update, generate precise latitude and longitude coordinates for the event's location, very close to the user's provided coordinates.
  {{else}}
  The news should be for various neighborhoods within the city of {{{location}}}. For each update, generate precise latitude and longitude coordinates for the event's location within {{{location}}}.
  {{/if}}

  For each news update, provide a unique ID, a catchy title, a relevant category from the list above, a short description mentioning specific local landmarks or streets, a realistic timestamp from the last few days, precise coordinates (latitude and longitude), and a two-word hint for a thumbnail image.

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
    const {output: promptOutput} = await getCityUpdatesPrompt(input);
    if (!promptOutput?.updates) {
        return { updates: [] };
    }

    const updatesWithImages = await Promise.all(
        promptOutput.updates.map(async (update) => {
            try {
                const {media} = await ai.generate({
                    model: 'googleai/gemini-2.0-flash-preview-image-generation',
                    prompt: `Generate a photorealistic, news-style image that directly illustrates the following event: "${update.title}". The scene should feel authentic and relevant to ${update.dataAiHint}. Avoid any text, watermarks, or logos in the image.`,
                    config: {
                        responseModalities: ['TEXT', 'IMAGE'],
                        safetySettings: [
                            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                            { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                            { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
                        ],
                    },
                });
                return {
                    ...update,
                    imageUrl: media?.url,
                };
            } catch (error)
                {
                console.error(`Failed to generate image for "${update.title}":`, error);
                return {
                    ...update,
                    imageUrl: undefined,
                };
            }
        })
    );

    return { updates: updatesWithImages };
  }
);
