'use server';

/**
 * @fileOverview Summarizes event reports using AI, providing a quick understanding of events and their impact.
 *
 * - summarizeEventReport - A function that summarizes the report.
 * - SummarizeEventReportInput - The input type for the summarizeEventReport function.
 * - SummarizeEventReportOutput - The return type for the summarizeEventReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeEventReportInputSchema = z.object({
  reportText: z.string().describe('The text content of the event report.'),
  eventCategory: z.string().describe('The category of the event (e.g., traffic, civic issue).'),
  location: z.string().describe('The location of the event.'),
  timestamp: z.string().describe('The timestamp of the event.'),
});

export type SummarizeEventReportInput = z.infer<typeof SummarizeEventReportInputSchema>;

const SummarizeEventReportOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the event report.'),
  keyFacts: z.array(z.string()).describe('A list of the most important facts from the report.'),
  availableActions: z.array(z.string()).describe('Suggested actions related to the event.'),
});

export type SummarizeEventReportOutput = z.infer<typeof SummarizeEventReportOutputSchema>;

export async function summarizeEventReport(input: SummarizeEventReportInput): Promise<SummarizeEventReportOutput> {
  return summarizeEventReportFlow(input);
}

const summarizeEventReportPrompt = ai.definePrompt({
  name: 'summarizeEventReportPrompt',
  input: {schema: SummarizeEventReportInputSchema},
  output: {schema: SummarizeEventReportOutputSchema},
  prompt: `You are an AI assistant helping citizens understand urban events.

  Given the following event report, provide a concise summary, identify key facts, and suggest available actions.

  Event Category: {{{eventCategory}}}
  Location: {{{location}}}
  Timestamp: {{{timestamp}}}
  Report: {{{reportText}}}

  Summary Guidelines:
  - Be brief and informative.
  - Focus on the most important details.

  Key Facts Guidelines:
  - List the most critical facts from the report.

  Available Actions Guidelines:
  - Suggest relevant actions that a citizen might take in response to the event.
  - Be specific and practical.

  Output:
  - Summary: (Concise summary of the event)
  - Key Facts: (List of key facts)
  - Available Actions: (List of available actions)
`,
});

const summarizeEventReportFlow = ai.defineFlow(
  {
    name: 'summarizeEventReportFlow',
    inputSchema: SummarizeEventReportInputSchema,
    outputSchema: SummarizeEventReportOutputSchema,
  },
  async input => {
    const {output} = await summarizeEventReportPrompt(input);
    return output!;
  }
);
