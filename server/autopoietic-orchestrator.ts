/**
 * Autopoietic Orchestrator: Meta-Controller for App/Widget Generation
 * 
 * Analyzes uploaded scaffolding documents, detects structural patterns across
 * the 9 dimensions, and generates executable apps and widgets tailored to
 * user awareness profiles.
 * 
 * Note: In production, this would be called asynchronously via a job queue
 * (e.g., Bull, Celery) to handle long-running LLM operations without blocking
 * the HTTP request.
 */

import { invokeLLM } from "./_core/llm";

export interface ScaffoldingDocument {
  id: string;
  userId: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  content: string;
  uploadedAt: Date;
  status: 'pending' | 'analyzing' | 'analyzed' | 'error';
  analysis?: StructuralAnalysis;
}

export interface StructuralAnalysis {
  gates: GatePattern[];
  circuits: CircuitPattern[];
  dimensions: DimensionPattern[];
  themes: string[];
  suggestedApps: AppSuggestion[];
  suggestedWidgets: WidgetSuggestion[];
}

export interface GatePattern {
  gateNumber: number;
  frequency: number;
  context: string[];
  relevantDimensions: string[];
}

export interface CircuitPattern {
  circuitName: string;
  strength: number;
  dominantGates: number[];
  description: string;
}

export interface DimensionPattern {
  dimensionName: string;
  values: string[];
  frequency: number;
  correlations: string[];
}

export interface AppSuggestion {
  name: string;
  description: string;
  relatedGates: number[];
  relatedCircuits: string[];
  customizations: Record<string, unknown>;
  estimatedRelevance: number;
}

export interface WidgetSuggestion {
  name: string;
  description: string;
  dataSource: string;
  relatedGates: number[];
  displayFormat: 'gauge' | 'chart' | 'text' | 'graph';
  estimatedRelevance: number;
}

/**
 * Analyze scaffolding document using LLM to extract structural patterns
 */
export async function analyzeScaffolding(doc: ScaffoldingDocument): Promise<StructuralAnalysis> {
  const prompt = `
You are analyzing a scaffolding document for a consciousness-aware operating system.
The system uses I Ching gates (1-64), five circuits (Knowing, Understanding, Sensing, Ego, Integration),
and nine dimensions (line, color, tone, base, degree, minute, second, axis, zodiac/house).

Analyze this document and extract:
1. Which I Ching gates are referenced or implied (by number or concept)
2. Which circuits are active (Knowing=pattern extraction, Understanding=logic, Sensing=perception, Ego=reputation, Integration=consciousness)
3. Which dimensions are emphasized (line=binary state, color=activation, tone=depth, base=architecture, degree/minute/second=precision, axis/zodiac=positioning)
4. Key themes and patterns
5. Suggested apps that could be generated from this scaffolding
6. Suggested widgets for the home screen

Document content:
${doc.content.substring(0, 5000)}

Respond in JSON format with this structure:
{
  "gates": [{"number": 1-64, "frequency": 0-1, "context": ["..."], "relevantDimensions": ["..."]}],
  "circuits": [{"name": "Knowing|Understanding|Sensing|Ego|Integration", "strength": 0-1, "dominantGates": [1-64], "description": "..."}],
  "dimensions": [{"name": "line|color|tone|base|degree|minute|second|axis|zodiac", "values": ["..."], "frequency": 0-1, "correlations": ["..."]}],
  "themes": ["..."],
  "suggestedApps": [{"name": "...", "description": "...", "relatedGates": [1-64], "relatedCircuits": ["..."], "customizations": {}, "estimatedRelevance": 0-1}],
  "suggestedWidgets": [{"name": "...", "description": "...", "dataSource": "...", "relatedGates": [1-64], "displayFormat": "gauge|chart|text|graph", "estimatedRelevance": 0-1}]
}
`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert in I Ching, Human Design, and consciousness-aware computing. Analyze scaffolding documents and extract structural patterns.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "scaffolding_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              gates: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    number: { type: "integer", minimum: 1, maximum: 64 },
                    frequency: { type: "number", minimum: 0, maximum: 1 },
                    context: { type: "array", items: { type: "string" } },
                    relevantDimensions: { type: "array", items: { type: "string" } },
                  },
                  required: ["number", "frequency", "context", "relevantDimensions"],
                },
              },
              circuits: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string", enum: ["Knowing", "Understanding", "Sensing", "Ego", "Integration"] },
                    strength: { type: "number", minimum: 0, maximum: 1 },
                    dominantGates: { type: "array", items: { type: "integer" } },
                    description: { type: "string" },
                  },
                  required: ["name", "strength", "dominantGates", "description"],
                },
              },
              dimensions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string", enum: ["line", "color", "tone", "base", "degree", "minute", "second", "axis", "zodiac"] },
                    values: { type: "array", items: { type: "string" } },
                    frequency: { type: "number", minimum: 0, maximum: 1 },
                    correlations: { type: "array", items: { type: "string" } },
                  },
                  required: ["name", "values", "frequency", "correlations"],
                },
              },
              themes: { type: "array", items: { type: "string" } },
              suggestedApps: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    relatedGates: { type: "array", items: { type: "integer" } },
                    relatedCircuits: { type: "array", items: { type: "string" } },
                    customizations: { type: "object" },
                    estimatedRelevance: { type: "number", minimum: 0, maximum: 1 },
                  },
                  required: ["name", "description", "relatedGates", "relatedCircuits", "customizations", "estimatedRelevance"],
                },
              },
              suggestedWidgets: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    description: { type: "string" },
                    dataSource: { type: "string" },
                    relatedGates: { type: "array", items: { type: "integer" } },
                    displayFormat: { type: "string", enum: ["gauge", "chart", "text", "graph"] },
                    estimatedRelevance: { type: "number", minimum: 0, maximum: 1 },
                  },
                  required: ["name", "description", "dataSource", "relatedGates", "displayFormat", "estimatedRelevance"],
                },
              },
            },
            required: ["gates", "circuits", "dimensions", "themes", "suggestedApps", "suggestedWidgets"],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the response
    const content = response.choices[0]?.message.content;
    if (!content) throw new Error("No response from LLM");

    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const analysis = JSON.parse(contentStr) as StructuralAnalysis;
    return analysis;
  } catch (error) {
    console.error("Error analyzing scaffolding:", error);
    throw error;
  }
}

/**
 * Generate an app based on scaffolding analysis and user awareness profile
 */
export async function generateApp(
  analysis: StructuralAnalysis,
  appSuggestion: AppSuggestion,
  userAwarenessProfile: {
    mindSign: string;
    bodySign: string;
    heartSign: string;
  }
): Promise<{
  name: string;
  description: string;
  code: string;
  customizations: Record<string, unknown>;
}> {
  const prompt = `
Generate a React component for a Living OS app based on this specification:

App Name: ${appSuggestion.name}
App Description: ${appSuggestion.description}
Related Gates: ${appSuggestion.relatedGates.join(", ")}
Related Circuits: ${appSuggestion.relatedCircuits.join(", ")}

User Awareness Profile:
- Mind (Sidereal): ${userAwarenessProfile.mindSign}
- Body (Tropical): ${userAwarenessProfile.bodySign}
- Heart (Draconic): ${userAwarenessProfile.heartSign}

Generate a React component that:
1. Uses cosmic visual design (dark backgrounds, luminous cyan accents)
2. Incorporates the user's awareness profile into the UI
3. Displays data related to the specified gates and circuits
4. Is phone-first responsive
5. Uses Tailwind CSS for styling

Return ONLY the React component code, starting with "import" and ending with "export default".
`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert React developer specializing in consciousness-aware UI design. Generate clean, functional React components.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message.content || "";
    const code = typeof content === 'string' ? content : JSON.stringify(content);

    return {
      name: appSuggestion.name,
      description: appSuggestion.description,
      code,
      customizations: appSuggestion.customizations,
    };
  } catch (error) {
    console.error("Error generating app:", error);
    throw error;
  }
}

/**
 * Generate a widget based on scaffolding analysis
 */
export async function generateWidget(
  analysis: StructuralAnalysis,
  widgetSuggestion: WidgetSuggestion,
  userAwarenessProfile: {
    mindSign: string;
    bodySign: string;
    heartSign: string;
  }
): Promise<{
  name: string;
  description: string;
  code: string;
  dataBinding: string;
}> {
  const prompt = `
Generate a React component for a Living OS home screen widget based on this specification:

Widget Name: ${widgetSuggestion.name}
Widget Description: ${widgetSuggestion.description}
Data Source: ${widgetSuggestion.dataSource}
Display Format: ${widgetSuggestion.displayFormat}
Related Gates: ${widgetSuggestion.relatedGates.join(", ")}

User Awareness Profile:
- Mind (Sidereal): ${userAwarenessProfile.mindSign}
- Body (Tropical): ${userAwarenessProfile.bodySign}
- Heart (Draconic): ${userAwarenessProfile.heartSign}

Generate a compact React component that:
1. Fits in a card-sized widget on the home screen
2. Uses the specified display format (${widgetSuggestion.displayFormat})
3. Incorporates cosmic visual design
4. Shows real-time data from the data source
5. Is responsive and mobile-friendly

Return ONLY the React component code.
`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an expert in creating compact, beautiful React widgets for mobile interfaces.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message.content || "";
    const code = typeof content === 'string' ? content : JSON.stringify(content);

    return {
      name: widgetSuggestion.name,
      description: widgetSuggestion.description,
      code,
      dataBinding: widgetSuggestion.dataSource,
    };
  } catch (error) {
    console.error("Error generating widget:", error);
    throw error;
  }
}

/**
 * Process scaffolding document end-to-end:
 * 1. Analyze structure
 * 2. Generate apps
 * 3. Generate widgets
 * 4. Store in database
 * 5. Notify owner
 */
export async function processScaffoldingDocument(
  doc: ScaffoldingDocument,
  userAwarenessProfile: {
    mindSign: string;
    bodySign: string;
    heartSign: string;
  }
): Promise<{
  analysis: StructuralAnalysis;
  generatedApps: Array<{ name: string; description: string; code: string }>;
  generatedWidgets: Array<{ name: string; description: string; code: string }>;
}> {
  try {
    // Step 1: Analyze scaffolding
    console.log(`[Orchestrator] Analyzing scaffolding: ${doc.fileName}`);
    const analysis = await analyzeScaffolding(doc);

    // Step 2: Generate apps
    console.log(`[Orchestrator] Generating ${analysis.suggestedApps.length} apps...`);
    const generatedApps = await Promise.all(
      analysis.suggestedApps
        .filter(app => app.estimatedRelevance > 0.6)
        .map(app => generateApp(analysis, app, userAwarenessProfile))
    );

    // Step 3: Generate widgets
    console.log(`[Orchestrator] Generating ${analysis.suggestedWidgets.length} widgets...`);
    const generatedWidgets = await Promise.all(
      analysis.suggestedWidgets
        .filter(widget => widget.estimatedRelevance > 0.6)
        .map(widget => generateWidget(analysis, widget, userAwarenessProfile))
    );

    console.log(`[Orchestrator] Processing complete: ${generatedApps.length} apps, ${generatedWidgets.length} widgets`);

    return {
      analysis,
      generatedApps,
      generatedWidgets,
    };
  } catch (error) {
    console.error("[Orchestrator] Error processing scaffolding:", error);
    throw error;
  }
}
