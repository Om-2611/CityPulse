
import {z} from 'genkit';

export const GetEventImageInputSchema = z.object({
  title: z.string().describe('The title of the event for which to generate an image.'),
  dataAiHint: z.string().describe('Keywords to guide the image generation process.'),
});
export type GetEventImageInput = z.infer<typeof GetEventImageInputSchema>;

export const GetEventImageOutputSchema = z.object({
  imageUrl: z.string().describe('A data URI of the generated image.').optional(),
});
export type GetEventImageOutput = z.infer<typeof GetEventImageOutputSchema>;
