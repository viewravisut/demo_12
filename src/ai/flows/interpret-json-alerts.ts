'use server';

/**
 * @fileOverview A flow to interpret raw JSON alerts from the anomaly detection model
 *               and present them in a human-readable format.
 *
 * - interpretJsonAlerts - A function that handles the JSON alert interpretation process.
 * - InterpretJsonAlertsInput - The input type for the interpretJsonAlerts function.
 * - InterpretJsonAlertsOutput - The return type for the interpretJsonAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretJsonAlertsInputSchema = z.object({
  jsonAlert: z
    .string()
    .describe('The raw JSON alert from the anomaly detection model.'),
});
export type InterpretJsonAlertsInput = z.infer<typeof InterpretJsonAlertsInputSchema>;

const InterpretJsonAlertsOutputSchema = z.object({
  humanReadableAlert: z
    .string()
    .describe('A human-readable interpretation of the JSON alert.'),
});
export type InterpretJsonAlertsOutput = z.infer<typeof InterpretJsonAlertsOutputSchema>;

export async function interpretJsonAlerts(
  input: InterpretJsonAlertsInput
): Promise<InterpretJsonAlertsOutput> {
  return interpretJsonAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretJsonAlertsPrompt',
  input: {schema: InterpretJsonAlertsInputSchema},
  output: {schema: InterpretJsonAlertsOutputSchema},
  prompt: `You are an expert anomaly detection alert interpreter.

You will receive a raw JSON alert from an anomaly detection model. Your task is to interpret this alert and present it in a human-readable format.
Highlight the key information and potential impact of each anomaly so that the user can quickly understand and respond to critical issues.

JSON Alert: {{{jsonAlert}}}`,
});

const interpretJsonAlertsFlow = ai.defineFlow(
  {
    name: 'interpretJsonAlertsFlow',
    inputSchema: InterpretJsonAlertsInputSchema,
    outputSchema: InterpretJsonAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
