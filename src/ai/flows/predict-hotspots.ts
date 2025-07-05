
'use server';
/**
 * @fileOverview Analyzes a collection of incident reports to identify and predict hotspots of recurring issues.
 *
 * - predictHotspots - A function that handles the hotspot prediction analysis.
 * - PredictHotspotsInput - The input type for the predictHotspots function.
 * - PredictHotspotsOutput - The return type for the predictHotspots function.
 */

import {ai} from '@/ai/genkit';
import { 
    PredictHotspotsInputSchema,
    PredictHotspotsOutputSchema,
    type PredictHotspotsInput,
    type PredictHotspotsOutput
} from '../schemas/hotspot-prediction';

export type { PredictHotspotsInput, PredictHotspotsOutput };

export async function predictHotspots(input: PredictHotspotsInput): Promise<PredictHotspotsOutput> {
  return predictHotspotsFlow(input);
}

const predictHotspotsPrompt = ai.definePrompt({
  name: 'predictHotspotsPrompt',
  input: {schema: PredictHotspotsInputSchema},
  output: {schema: PredictHotspotsOutputSchema},
  prompt: `You are an expert urban data analyst for CitySense, a smart city platform. Your task is to analyze a list of incident reports from the city of {{{locationContext}}} to identify "hotspots" - specific locations where problems are recurring.

Your entire response must be in the following language: {{{language}}}.

Analyze the following incident reports:
{{#each reports}}
- Report ID: {{{id}}}, Location: {{{location}}}, Category: {{{category}}}, Description: {{{description}}}
{{/each}}

Based on this data, your tasks are:
1.  **Identify Patterns**: Look for multiple reports of similar issues (e.g., 'potholes', 'water logging', 'traffic jams') that are clustered in the same specific location. A location could be a specific street, intersection, or small neighborhood.
2.  **Define Hotspots**: If you find a pattern of 2 or more related incidents in the same location, define it as a hotspot. Ignore isolated, one-off incidents.
3.  **Summarize Findings**: For each identified hotspot, provide a clear and concise summary. Explain what the recurring problem is and why it's a hotspot based on the data. For example: "This intersection consistently experiences heavy traffic jams during evening rush hour, as reported in multiple incidents."
4.  **Count Incidents**: For each hotspot, count how many reports from the list contribute to this specific problem pattern.
5.  **List Contributing Reports**: Provide the list of report IDs that support your analysis for each hotspot.

Generate a list of these hotspots. If no recurring problems are found, return an empty list.
`,
});

const predictHotspotsFlow = ai.defineFlow(
  {
    name: 'predictHotspotsFlow',
    inputSchema: PredictHotspotsInputSchema,
    outputSchema: PredictHotspotsOutputSchema,
  },
  async input => {
    // If there are fewer than 2 reports, it's not possible to find a pattern.
    if (input.reports.length < 2) {
        return { hotspots: [] };
    }
    try {
        const {output} = await predictHotspotsPrompt(input);
        return output!;
    } catch (error) {
        console.error("Error in predictHotspotsFlow:", error);
        // In case of an error from the AI service, return an empty list to prevent crashes.
        return { hotspots: [] };
    }
  }
);
