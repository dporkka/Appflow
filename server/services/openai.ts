import OpenAI from "openai";
import { WorkflowNode, WorkflowEdge } from "@shared/schema";

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface GeneratedWorkflow {
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export async function generateWorkflowFromNaturalLanguage(description: string): Promise<GeneratedWorkflow> {
  try {
    const prompt = `
You are a workflow automation expert. Convert the following natural language description into a structured workflow with nodes and connections.

Description: "${description}"

Create a workflow with the following node types available:
- webhook: Triggered by HTTP requests (triggers)
- schedule: Run at specific times (triggers)  
- email: Send email notifications (actions)
- http: Make HTTP/API requests (actions)
- database: Store or retrieve data (actions)
- condition: If/then logic (logic)
- delay: Wait before continuing (logic)

Return a JSON object with this exact structure:
{
  "name": "Workflow Name",
  "description": "Brief description of what this workflow does",
  "nodes": [
    {
      "id": "unique-id",
      "type": "webhook|schedule|email|http|database|condition|delay",
      "position": {"x": number, "y": number},
      "data": {
        "title": "Node Display Name",
        "config": {
          // Node-specific configuration
        }
      },
      "label": "Node Display Name"
    }
  ],
  "edges": [
    {
      "id": "edge-id",
      "source": "source-node-id",
      "target": "target-node-id"
    }
  ]
}

Position nodes in a logical flow from left to right, starting at x:200, y:100 and spacing them appropriately.
Ensure all node IDs are unique and all edges reference valid node IDs.
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system", 
          content: "You are a workflow automation expert. Always respond with valid JSON matching the exact structure requested."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate the response structure
    if (!result.name || !result.nodes || !Array.isArray(result.nodes)) {
      throw new Error("Invalid workflow structure generated");
    }

    return result as GeneratedWorkflow;
  } catch (error) {
    console.error("Error generating workflow:", error);
    throw new Error("Failed to generate workflow from natural language description");
  }
}

export async function optimizeWorkflow(nodes: WorkflowNode[], edges: WorkflowEdge[]): Promise<{ suggestions: string[] }> {
  try {
    const prompt = `
Analyze this workflow and provide optimization suggestions:

Nodes: ${JSON.stringify(nodes)}
Edges: ${JSON.stringify(edges)}

Provide suggestions for:
- Performance improvements
- Error handling
- Best practices
- Missing nodes or connections

Return JSON: {"suggestions": ["suggestion1", "suggestion2", ...]}
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
  } catch (error) {
    console.error("Error optimizing workflow:", error);
    return { suggestions: ["Unable to generate optimization suggestions at this time."] };
  }
}
