
import {z} from 'genkit';

export const NewsUpdateSchema = z.object({
  id: z.string().describe('A unique identifier for the news update.'),
  title: z.string().describe('The headline of the news update.'),
  category: z.enum(['Traffic', 'Civic Issue', 'Public Transport', 'Community Event', 'Weather Alert', 'Other']).describe('The category of the news update.'),
  description: z.string().describe('A brief summary of the news update.'),
  location: z.string().describe("The specific location name of the event (e.g., a street, neighborhood, or landmark)."),
  timestamp: z.string().describe('The ISO 8601 timestamp when the event occurred or was reported.'),
  dataAiHint: z.string().describe('Two keywords for generating a placeholder thumbnail image, e.g., "metro train" or "plastic ban".'),
  coordinates: z.object({
    lat: z.number().describe('The latitude of the event location.'),
    lon: z.number().describe('The longitude of the event location.')
  }).describe('The geographic coordinates of the event.'),
  sourceUrl: z.string().describe('A realistic but simulated URL of the news source (e.g., https://timesofindia.indiatimes.com/...).'),
});

export const GetCityUpdatesInputSchema = z.object({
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

export const GetCityUpdatesOutputSchema = z.object({
  updates: z.array(NewsUpdateSchema).describe('An array of 15 to 20 news updates.'),
});

export type GetCityUpdatesInput = z.infer<typeof GetCityUpdatesInputSchema>;
export type GetCityUpdatesOutput = z.infer<typeof GetCityUpdatesOutputSchema>;
