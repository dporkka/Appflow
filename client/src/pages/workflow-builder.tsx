import { useState, useCallback } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import Header from "@/components/header";
import WorkflowCanvas from "@/components/workflow-canvas";
import NaturalLanguageInput from "@/components/sidebar/natural-language-input";
import NodePalette from "@/components/sidebar/node-palette";
import PropertiesPanel from "@/components/sidebar/properties-panel";
import { queryClient } from "@/lib/queryClient";
import { useWorkflow } from "@/hooks/use-workflow";
import { WorkflowNode, WorkflowEdge } from "@shared/schema";
import { ReactFlowProvider } from "reactflow";

export default function WorkflowBuilder() {
  const { id: workflowId } = useParams();
  const [selectedProject, setSelectedProject] = useState<number>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: workflows = [] } = useQuery({
    queryKey: ["/api/projects", selectedProject, "workflows"],
    enabled: !!selectedProject,
  });

  const { data: currentWorkflow } = useQuery({
    queryKey: ["/api/workflows", workflowId],
    enabled: !!workflowId,
  });

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    updateNode,
    deleteNode,
    deleteEdge,
  } = useWorkflow(currentWorkflow);

  const saveWorkflowMutation = useMutation({
    mutationFn: async (data: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }) => {
      if (!workflowId) return;
      const response = await fetch(`/api/workflows/${workflowId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to save workflow');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows", workflowId] });
    },
  });

  const testWorkflowMutation = useMutation({
    mutationFn: async (input: any) => {
      if (!workflowId) return;
      const response = await fetch(`/api/workflows/${workflowId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      });
      if (!response.ok) throw new Error('Failed to execute workflow');
      return response.json();
    },
  });

  const handleSaveWorkflow = useCallback(() => {
    saveWorkflowMutation.mutate({ nodes, edges });
  }, [nodes, edges, saveWorkflowMutation]);

  const handleTestWorkflow = useCallback((input: any) => {
    testWorkflowMutation.mutate(input);
  }, [testWorkflowMutation]);

  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
  }, []);

  const selectedNode = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) : null;

  return (
    <ReactFlowProvider>
      <div className="h-screen flex flex-col bg-background">
        <Header
          projects={projects}
          selectedProject={selectedProject}
          onProjectChange={setSelectedProject}
          onSave={handleSaveWorkflow}
          onTest={() => handleTestWorkflow({})}
          isSaving={saveWorkflowMutation.isPending}
          isTesting={testWorkflowMutation.isPending}
        />
        
        <div className="flex-1 flex">
          {/* Left Sidebar */}
          <aside className="w-80 bg-card border-r border-border flex flex-col">
            <NaturalLanguageInput
              projectId={selectedProject}
              onWorkflowGenerated={(workflow) => {
                // Handle generated workflow
                workflow.nodes.forEach(node => addNode(node));
                // Add edges would need to be implemented
              }}
            />
            <NodePalette onNodeAdd={addNode} />
          </aside>

          {/* Main Canvas */}
          <main className="flex-1">
            <WorkflowCanvas
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeSelect={handleNodeSelect}
              onNodeDelete={deleteNode}
              onEdgeDelete={deleteEdge}
            />
          </main>

          {/* Right Panel */}
          <aside className="w-80 bg-card border-l border-border">
            <PropertiesPanel
              selectedNode={selectedNode}
              onNodeUpdate={updateNode}
              onTest={handleTestWorkflow}
              isTestRunning={testWorkflowMutation.isPending}
              execution={testWorkflowMutation.data}
            />
          </aside>
        </div>
      </div>
    </ReactFlowProvider>
  );
}
