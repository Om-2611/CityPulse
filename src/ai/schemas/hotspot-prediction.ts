/**
 * @fileOverview Schemas for the hotspot prediction flow.
 */
import {z} from 'genkit';

// A simplified schema representing the key details of an incident report.
const IncidentReportSchema = z.object({
    id: z.string().describe('The unique ID of the report.'),
    location: z.string().describe('The specific location of the incident.'),
    category: z.string().describe('The category of the incident (e.g., Traffic, Civic Issue).'),
    description: z.string().optional().describe('A brief description of the incident.'),
});

export const PredictHotspotsInputSchema = z.object({
    reports: z.array(IncidentReportSchema).describe('A list of all incident reports to be analyzed.'),
    locationContext: z.string().describe('The overall city or area context for the analysis (e.g., "Bengaluru").'),
    language: z.string().describe('The language for the analysis output (e.g., "English", "Hindi").'),
});
export type PredictHotspotsInput = z.infer<typeof PredictHotspotsInputSchema>;

export const HotspotSchema = z.object({
    location: z.string().describe('The specific location identified as a hotspot (e.g., a street name, intersection, or neighborhood).'),
    category: z.string().describe('The primary category of recurring issues at this hotspot.'),
    summary: z.string().describe('A concise, one or two-sentence summary explaining why this location is a hotspot and the nature of the recurring problems.'),
    incidentCount: z.number().describe('The number of individual reports that contribute to this specific problem pattern.'),
    contributingReports: z.array(z.string()).describe('A list of IDs of the reports that were used to identify this hotspot.'),
});

export const PredictHotspotsOutputSchema = z.object({
    hotspots: z.array(HotspotSchema).describe('An array of identified hotspots with recurring issues.'),
});
export type PredictHotspotsOutput = z.infer<typeof PredictHotspotsOutputSchema>;
