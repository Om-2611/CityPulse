import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-event-report.ts';
import '@/ai/flows/get-city-updates.ts';
import '@/ai/flows/get-event-image.ts';
import '@/ai/flows/analyze-user-report.ts';
import '@/ai/flows/transcribe-audio.ts';
import '@/ai/flows/predict-hotspots.ts';
