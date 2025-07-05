
'use server';

/**
 * @fileOverview Analyzes user-submitted reports using AI to generate a summary, category, and plausibility assessment.
 *
 * - analyzeUserReport - A function that handles the report analysis.
 * - AnalyzeUserReportInput - The input type for the analyzeUserReport function.
 * - AnalyzeUserReportOutput - The return type for the analyzeUserReport function.
 */

import {ai} from '@/ai/genkit';
import { 
    AnalyzeUserReportInputSchema,
    AnalyzeUserReportOutputSchema,
    type AnalyzeUserReportInput,
    type AnalyzeUserReportOutput
} from '../schemas/user-report-analysis';

export type { AnalyzeUserReportInput, AnalyzeUserReportOutput };

export async function analyzeUserReport(input: AnalyzeUserReportInput): Promise<AnalyzeUserReportOutput> {
  return analyzeUserReportFlow(input);
}

const analyzeUserReportPrompt = ai.definePrompt({
  name: 'analyzeUserReportPrompt',
  input: {schema: AnalyzeUserReportInputSchema},
  output: {schema: AnalyzeUserReportOutputSchema},
  prompt: `You are an AI assistant for CitySense. Your task is to analyze a user-submitted event report to verify its contents and prepare it for the news feed. The report is for the city of {{{location}}}.

Your response must be in the following language: {{{language}}}.

Report Information:
{{#if reportText}}
- Text Description: {{{reportText}}}
{{/if}}
{{#if imageDataUri}}
- Image: {{media url=imageDataUri}}
{{/if}}

Your Tasks:
1.  **Summarize the Report**: Based on the text and/or image, write a one-paragraph summary suitable for a news update. If there's no text, describe the image. If there is no image, summarize the text.
2.  **Categorize the Event**: Assign the most relevant category: 'Traffic', 'Civic Issue', 'Public Event', or 'Other'.
3.  **Create a Headline**: Write a short, engaging, news-style headline for the event.
4.  **Assess Plausibility**: Analyze the report for plausibility. Is it a realistic event for a city? Set 'isPlausible' to true or false.
5.  **Explain Your Assessment**: Briefly justify your plausibility assessment in one sentence. For example, "The image clearly shows a pothole on a city street." or "The report seems exaggerated and lacks concrete details."

Provide the output in the specified JSON format.
`,
});

const analyzeUserReportFlow = ai.defineFlow(
  {
    name: 'analyzeUserReportFlow',
    inputSchema: AnalyzeUserReportInputSchema,
    outputSchema: AnalyzeUserReportOutputSchema,
  },
  async input => {
    const {output} = await analyzeUserReportPrompt(input);
    return output!;
  }
);
