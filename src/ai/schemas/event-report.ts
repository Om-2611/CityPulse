
import {z} from 'genkit';

export const SummarizeEventReportInputSchema = z.object({
  reportText: z.string().describe('The text content of the event report.'),
  eventCategory: z.string().describe('The category of the event (e.g., traffic, civic issue).'),
  location: z.string().describe('The location of the event.'),
  timestamp: z.string().describe('The timestamp of the event.'),
  language: z.string().describe('The language for the summary (e.g., "English", "Hindi", "Telugu").'),
});

export type SummarizeEventReportInput = z.infer<typeof SummarizeEventReportInputSchema>;

export const SummarizeEventReportOutputSchema = z.object({
  summary: z.string().describe('A detailed summary of the event.'),
  resolutionSteps: z.array(z.string()).describe('A list of actions being taken by authorities to resolve the issue.'),
});

export type SummarizeEventReportOutput = z.infer<typeof SummarizeEventReportOutputSchema>;
