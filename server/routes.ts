import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateWorkflowFromNaturalLanguage, optimizeWorkflow } from "./services/openai";
import { insertProjectSchema, insertWorkflowSchema, insertWorkflowExecutionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Projects
  app.get("/api/projects", async (req, res) => {
    try {
      // For demo, using user ID 1
      const projects = await storage.getProjectsByUserId(1);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const projectData = insertProjectSchema.parse({
        ...req.body,
        userId: 1 // Demo user
      });
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid project data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create project" });
      }
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const updates = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(projectId, updates);
      
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid project data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update project" });
      }
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const projectId = parseInt(req.params.id);
      const deleted = await storage.deleteProject(projectId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Project not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // Workflows
  app.get("/api/projects/:projectId/workflows", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const workflows = await storage.getWorkflowsByProjectId(projectId);
      res.json(workflows);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workflows" });
    }
  });

  app.post("/api/projects/:projectId/workflows", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const workflowData = insertWorkflowSchema.parse({
        ...req.body,
        projectId
      });
      const workflow = await storage.createWorkflow(workflowData);
      res.json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid workflow data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create workflow" });
      }
    }
  });

  app.get("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const workflow = await storage.getWorkflow(workflowId);
      
      if (!workflow) {
        return res.status(404).json({ message: "Workflow not found" });
      }
      
      res.json(workflow);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workflow" });
    }
  });

  app.put("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const updates = insertWorkflowSchema.partial().parse(req.body);
      const workflow = await storage.updateWorkflow(workflowId, updates);
      
      if (!workflow) {
        return res.status(404).json({ message: "Workflow not found" });
      }
      
      res.json(workflow);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid workflow data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update workflow" });
      }
    }
  });

  app.delete("/api/workflows/:id", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const deleted = await storage.deleteWorkflow(workflowId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Workflow not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete workflow" });
    }
  });

  // Natural Language Workflow Generation
  app.post("/api/workflows/generate", async (req, res) => {
    try {
      const { description, projectId } = req.body;
      
      if (!description || typeof description !== 'string') {
        return res.status(400).json({ message: "Description is required" });
      }

      const generatedWorkflow = await generateWorkflowFromNaturalLanguage(description);
      
      // Create the workflow in storage if projectId is provided
      if (projectId) {
        const workflow = await storage.createWorkflow({
          projectId: parseInt(projectId),
          name: generatedWorkflow.name,
          description: generatedWorkflow.description,
          nodes: generatedWorkflow.nodes,
          edges: generatedWorkflow.edges,
          isActive: false
        });
        
        res.json(workflow);
      } else {
        res.json(generatedWorkflow);
      }
    } catch (error) {
      console.error("Error generating workflow:", error);
      res.status(500).json({ message: "Failed to generate workflow from description" });
    }
  });

  // Workflow Optimization
  app.post("/api/workflows/:id/optimize", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const workflow = await storage.getWorkflow(workflowId);
      
      if (!workflow) {
        return res.status(404).json({ message: "Workflow not found" });
      }

      const optimization = await optimizeWorkflow(workflow.nodes, workflow.edges);
      res.json(optimization);
    } catch (error) {
      res.status(500).json({ message: "Failed to optimize workflow" });
    }
  });

  // Workflow Executions
  app.post("/api/workflows/:id/execute", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const { input } = req.body;
      
      const workflow = await storage.getWorkflow(workflowId);
      if (!workflow) {
        return res.status(404).json({ message: "Workflow not found" });
      }

      // Create execution record
      const execution = await storage.createWorkflowExecution({
        workflowId,
        status: "running",
        input,
        output: null,
        logs: ["Workflow execution started"]
      });

      // Simulate workflow execution
      setTimeout(async () => {
        const logs = [
          "Workflow execution started",
          "Processing nodes...",
          "Webhook triggered successfully",
          "Condition evaluated",
          "Email sent successfully", 
          "Database updated",
          "Workflow completed successfully"
        ];

        await storage.updateWorkflowExecution(execution.id, {
          status: "success",
          output: { result: "Workflow executed successfully" },
          logs
        });
      }, 2000);

      res.json(execution);
    } catch (error) {
      res.status(500).json({ message: "Failed to execute workflow" });
    }
  });

  app.get("/api/workflows/:id/executions", async (req, res) => {
    try {
      const workflowId = parseInt(req.params.id);
      const executions = await storage.getWorkflowExecutionsByWorkflowId(workflowId);
      res.json(executions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch executions" });
    }
  });

  app.get("/api/executions/:id", async (req, res) => {
    try {
      const executionId = parseInt(req.params.id);
      const execution = await storage.getWorkflowExecution(executionId);
      
      if (!execution) {
        return res.status(404).json({ message: "Execution not found" });
      }
      
      res.json(execution);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch execution" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
