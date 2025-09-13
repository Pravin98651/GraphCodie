'use server';
/**
 * @fileOverview An AI flow to detect graph structures from an image.
 *
 * - detectGraphFromImage - A function that handles the graph detection process.
 * - DetectGraphInput - The input type for the detectGraphFromImage function.
 * - DetectGraphOutput - The return type for the detectGraphFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NodeSchema = z.object({
  label: z.string().describe("The text label of the node (e.g., 'A', 'N1')."),
  x: z.number().describe("The normalized horizontal position of the node's center (from 0.0 to 1.0, left to right)."),
  y: z.number().describe("The normalized vertical position of the node's center (from 0.0 to 1.0, top to bottom)."),
});

const EdgeSchema = z.object({
  source: z.string().describe("The label of the source node for this edge."),
  target: z.string().describe("The label of the target node for this edge."),
  weight: z.number().default(1).describe("The weight of the edge, if visible. Defaults to 1."),
  directed: z.boolean().default(false).describe("True if the edge is directed (has an arrowhead), otherwise false."),
  label: z.string().default('').describe("The label for the edge, if any.")
});

const DetectGraphInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a graph diagram, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectGraphInput = z.infer<typeof DetectGraphInputSchema>;

const DetectGraphOutputSchema = z.object({
  nodes: z.array(NodeSchema).describe("An array of all detected nodes in the graph."),
  edges: z.array(EdgeSchema).describe("An array of all detected edges connecting the nodes."),
});
export type DetectGraphOutput = z.infer<typeof DetectGraphOutputSchema>;

export async function detectGraphFromImage(input: DetectGraphInput): Promise<DetectGraphOutput> {
  return detectGraphFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectGraphPrompt',
  input: {schema: DetectGraphInputSchema},
  output: {schema: DetectGraphOutputSchema},
  prompt: `You are an expert in graph theory and image analysis. Your task is to analyze the provided image of a graph diagram and extract its structure.

Identify all the nodes (circles or boxes with labels) and all the edges (lines connecting the nodes).

For each node, provide its text label and its normalized (x, y) coordinates. The coordinates should be between 0.0 and 1.0, where (0,0) is the top-left corner and (1,1) is the bottom-right corner of the image.

For each edge, identify the labels of the source and target nodes it connects. Also, determine if the edge is directed (has an arrowhead) and extract its weight if a number is written near it.

Return the result in the specified JSON format. Ensure all node labels in the edges array correspond exactly to the labels in the nodes array.

Image to analyze: {{media url=photoDataUri}}`,
});

const detectGraphFlow = ai.defineFlow(
  {
    name: 'detectGraphFlow',
    inputSchema: DetectGraphInputSchema,
    outputSchema: DetectGraphOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        throw new Error("Failed to get a valid response from the model.");
    }
    return output;
  }
);
