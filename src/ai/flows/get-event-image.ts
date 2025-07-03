
'use server';
/**
 * @fileOverview Generates an image for a specific event.
 *
 * - getEventImage - A function that generates an image based on an event title and hint.
 * - GetEventImageInput - The input type for the getEventImage function.
 * - GetEventImageOutput - The return type for the getEventImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetEventImageInputSchema = z.object({
  title: z.string().describe('The title of the event for which to generate an image.'),
  dataAiHint: z.string().describe('Keywords to guide the image generation process.'),
});
export type GetEventImageInput = z.infer<typeof GetEventImageInputSchema>;

const GetEventImageOutputSchema = z.object({
  imageUrl: z.string().describe('A data URI of the generated image.').optional(),
});
export type GetEventImageOutput = z.infer<typeof GetEventImageOutputSchema>;

export async function getEventImage(input: GetEventImageInput): Promise<GetEventImageOutput> {
  return getEventImageFlow(input);
}

const getEventImageFlow = ai.defineFlow(
  {
    name: 'getEventImageFlow',
    inputSchema: GetEventImageInputSchema,
    outputSchema: GetEventImageOutputSchema,
  },
  async ({ title, dataAiHint }) => {
    try {
      const {media} = await ai.generate({
          model: 'googleai/gemini-2.0-flash-preview-image-generation',
          prompt: `Generate a photorealistic, news-style image that directly illustrates the following event: "${title}". The scene should feel authentic and relevant to ${dataAiHint}. Avoid any text, watermarks, or logos in the image.`,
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
      return { imageUrl: media?.url };
    } catch (error) {
      console.error(`Failed to generate image for "${title}":`, error);
      return { imageUrl: undefined };
    }
  }
);
