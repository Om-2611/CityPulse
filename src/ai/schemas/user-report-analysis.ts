
'use server';

/**
 * @fileOverview Schemas for the user report analysis flow.
 */

import {z} from 'genkit';

export const AnalyzeUserReportInputSchema = z.object({
  reportText: z.string().optional().describe('The text description of the event submitted by the user.'),
  imageDataUri: z.string().optional().describe("An image of the event, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  location: z.string().describe('The location of the event (e.g., neighborhood, street).'),
  language: z.string().describe('The language for the analysis output (e.g., "English", "Hindi").'),
}).refine(data => data.reportText || data.imageDataUri, {
    message: 'Either reportText or imageDataUri must be provided.',
});
export type AnalyzeUserReportInput = z.infer<typeof AnalyzeUserReportInputSchema>;

export const AnalyzeUserReportOutputSchema = z.object({
  summary: z.string().describe('A one-paragraph summary of the event, suitable for a news update.'),
  category: z.enum(['Traffic', 'Civic Issue', 'Public Event', 'Other']).describe("The most relevant category for the event."),
  headline: z.string().describe('A short, engaging, news-style headline for the event.'),
  isPlausible: z.boolean().describe('An assessment of whether the report seems realistic and plausible.'),
  plausibilityReasoning: z.string().describe('A brief, one-sentence justification for the plausibility assessment.'),
});
export type AnalyzeUserReportOutput = z.infer<typeof AnalyzeUserReportOutputSchema>;
