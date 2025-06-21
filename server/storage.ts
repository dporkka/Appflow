import { 
  users, projects, workflows, workflowExecutions,
  type User, type InsertUser,
  type Project, type InsertProject,
  type Workflow, type InsertWorkflow,
  type WorkflowExecution, type InsertWorkflowExecution,
  type WorkflowNode, type WorkflowEdge
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Projects
  getProject(id: number): Promise<Project | undefined>;
  getProjectsByUserId(userId: number): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<boolean>;

  // Workflows
  getWorkflow(id: number): Promise<Workflow | undefined>;
  getWorkflowsByProjectId(projectId: number): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: number, updates: Partial<InsertWorkflow>): Promise<Workflow | undefined>;
  deleteWorkflow(id: number): Promise<boolean>;

  // Workflow Executions
  getWorkflowExecution(id: number): Promise<WorkflowExecution | undefined>;
  getWorkflowExecutionsByWorkflowId(workflowId: number): Promise<WorkflowExecution[]>;
  createWorkflowExecution(execution: InsertWorkflowExecution): Promise<WorkflowExecution>;
  updateWorkflowExecution(id: number, updates: Partial<InsertWorkflowExecution>): Promise<WorkflowExecution | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private projects: Map<number, Project>;
  private workflows: Map<number, Workflow>;
  private workflowExecutions: Map<number, WorkflowExecution>;
  private currentUserId: number;
  private currentProjectId: number;
  private currentWorkflowId: number;
  private currentExecutionId: number;

  constructor() {
    this.users = new Map();
    this.projects = new Map();
    this.workflows = new Map();
    this.workflowExecutions = new Map();
    this.currentUserId = 1;
    this.currentProjectId = 1;
    this.currentWorkflowId = 1;
    this.currentExecutionId = 1;

    // Create a default user and project for demo
    this.createUser({ username: "demo", password: "demo123" }).then(user => {
      this.createProject({
        name: "E-commerce Order Processing",
        description: "Automated order processing workflow",
        userId: user.id
      });
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Projects
  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjectsByUserId(userId: number): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(project => project.userId === userId);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const now = new Date();
    const project: Project = {
      ...insertProject,
      id,
      description: insertProject.description || null,
      createdAt: now,
      updatedAt: now
    };
    this.projects.set(id, project);
    return project;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const project = this.projects.get(id);
    if (!project) return undefined;

    const updatedProject: Project = {
      ...project,
      ...updates,
      updatedAt: new Date()
    };
    this.projects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteProject(id: number): Promise<boolean> {
    return this.projects.delete(id);
  }

  // Workflows
  async getWorkflow(id: number): Promise<Workflow | undefined> {
    return this.workflows.get(id);
  }

  async getWorkflowsByProjectId(projectId: number): Promise<Workflow[]> {
    return Array.from(this.workflows.values()).filter(workflow => workflow.projectId === projectId);
  }

  async createWorkflow(insertWorkflow: InsertWorkflow): Promise<Workflow> {
    const id = this.currentWorkflowId++;
    const now = new Date();
    const workflow: Workflow = {
      ...insertWorkflow,
      id,
      description: insertWorkflow.description || null,
      nodes: Array.isArray(insertWorkflow.nodes) ? insertWorkflow.nodes as WorkflowNode[] : [],
      edges: Array.isArray(insertWorkflow.edges) ? insertWorkflow.edges as WorkflowEdge[] : [],
      isActive: insertWorkflow.isActive || false,
      createdAt: now,
      updatedAt: now
    };
    this.workflows.set(id, workflow);
    return workflow;
  }

  async updateWorkflow(id: number, updates: Partial<InsertWorkflow>): Promise<Workflow | undefined> {
    const workflow = this.workflows.get(id);
    if (!workflow) return undefined;

    const updatedWorkflow: Workflow = {
      ...workflow,
      ...updates,
      description: updates.description !== undefined ? updates.description : workflow.description,
      nodes: Array.isArray(updates.nodes) ? updates.nodes as WorkflowNode[] : workflow.nodes,
      edges: Array.isArray(updates.edges) ? updates.edges as WorkflowEdge[] : workflow.edges,
      isActive: updates.isActive !== undefined ? updates.isActive : workflow.isActive,
      updatedAt: new Date()
    };
    this.workflows.set(id, updatedWorkflow);
    return updatedWorkflow;
  }

  async deleteWorkflow(id: number): Promise<boolean> {
    return this.workflows.delete(id);
  }

  // Workflow Executions
  async getWorkflowExecution(id: number): Promise<WorkflowExecution | undefined> {
    return this.workflowExecutions.get(id);
  }

  async getWorkflowExecutionsByWorkflowId(workflowId: number): Promise<WorkflowExecution[]> {
    return Array.from(this.workflowExecutions.values()).filter(execution => execution.workflowId === workflowId);
  }

  async createWorkflowExecution(insertExecution: InsertWorkflowExecution): Promise<WorkflowExecution> {
    const id = this.currentExecutionId++;
    const now = new Date();
    const execution: WorkflowExecution = {
      ...insertExecution,
      id,
      input: insertExecution.input || null,
      output: insertExecution.output || null,
      logs: Array.isArray(insertExecution.logs) ? insertExecution.logs as string[] : [],
      status: insertExecution.status as "pending" | "running" | "success" | "error",
      startedAt: now,
      completedAt: null
    };
    this.workflowExecutions.set(id, execution);
    return execution;
  }

  async updateWorkflowExecution(id: number, updates: Partial<InsertWorkflowExecution>): Promise<WorkflowExecution | undefined> {
    const execution = this.workflowExecutions.get(id);
    if (!execution) return undefined;

    const updatedExecution: WorkflowExecution = {
      ...execution,
      ...updates,
      status: (updates.status as "pending" | "running" | "success" | "error") || execution.status,
      input: updates.input !== undefined ? updates.input : execution.input,
      output: updates.output !== undefined ? updates.output : execution.output,
      logs: Array.isArray(updates.logs) ? updates.logs as string[] : execution.logs,
      completedAt: updates.status && ['success', 'error'].includes(updates.status) ? new Date() : execution.completedAt
    };
    this.workflowExecutions.set(id, updatedExecution);
    return updatedExecution;
  }
}

export const storage = new MemStorage();
