
'use server';

/**
 * @fileOverview Summarizes event reports using AI, providing a quick understanding of events and their impact.
 *
 * - summarizeEventReport - A function that summarizes the report.
 * - SummarizeEventReportInput - The input type for the summarizeEventReport function.
 * - SummarizeEventReportOutput - The return type for the summarizeEventReport function.
 */

import {ai} from '@/ai/genkit';
import { 
    SummarizeEventReportInputSchema, 
    SummarizeEventReportOutputSchema,
    type SummarizeEventReportInput,
    type SummarizeEventReportOutput
} from '../schemas/event-report';

export type { SummarizeEventReportInput, SummarizeEventReportOutput };

export async function summarizeEventReport(input: SummarizeEventReportInput): Promise<SummarizeEventReportOutput> {
  return summarizeEventReportFlow(input);
}

const summarizeEventReportPrompt = ai.definePrompt({
  name: 'summarizeEventReportPrompt',
  input: {schema: SummarizeEventReportInputSchema},
  output: {schema: SummarizeEventReportOutputSchema},
  prompt: `You are an AI assistant for CitySense. Your task is to provide a detailed analysis of a reported city event.

  The entire response must be in the following language: {{{language}}}.

  Event Information:
  - Category: {{{eventCategory}}}
  - Location: {{{location}}}
  - Timestamp: {{{timestamp}}}
  - Initial Report: {{{reportText}}}

  Your Tasks:
  1.  **Generate a Detailed Summary**: Expand on the initial report to create a comprehensive summary that gives the user a full picture of what happened.
  2.  **Outline Resolution Steps**: Describe the specific actions being taken by the responsible government agency or authority to address and resolve the issue. If no actions are mentioned in the report, propose 2-3 realistic, practical steps they would likely take based on the event type.

  Provide the output in the specified JSON format.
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
