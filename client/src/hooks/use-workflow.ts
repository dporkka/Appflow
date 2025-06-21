import { useState, useCallback, useMemo } from "react";
import {
  Node,
  Edge,
  Connection,
  OnNodesChange,
  OnEdgesChange,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from "reactflow";
import { WorkflowNode, WorkflowEdge, Workflow } from "@shared/schema";

export function useWorkflow(initialWorkflow?: Workflow | null) {
  const [nodes, setNodes] = useState<WorkflowNode[]>(
    initialWorkflow?.nodes || []
  );
  const [edges, setEdges] = useState<WorkflowEdge[]>(
    initialWorkflow?.edges || []
  );

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => {
      setNodes((nds) => {
        const reactFlowNodes = nds.map((node) => ({
          id: node.id,
          type: "workflowNode",
          position: node.position,
          data: node.data,
        }));
        
        const updatedNodes = applyNodeChanges(changes, reactFlowNodes);
        
        return updatedNodes.map((node) => ({
          id: node.id,
          type: node.data?.nodeType || "webhook",
          position: node.position,
          data: node.data,
          label: node.data?.title || "Untitled",
        }));
      });
    },
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      setEdges((eds) => {
        const reactFlowEdges = eds.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: edge.type,
        }));
        
        const updatedEdges = applyEdgeChanges(changes, reactFlowEdges);
        
        return updatedEdges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: edge.type,
        }));
      });
    },
    []
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      
      const newEdge: WorkflowEdge = {
        id: `edge-${connection.source}-${connection.target}`,
        source: connection.source,
        target: connection.target,
        type: "smoothstep",
      };
      
      setEdges((eds) => [...eds, newEdge]);
    },
    []
  );

  const addNode = useCallback((node: WorkflowNode) => {
    setNodes((nds) => [...nds, node]);
  }, []);

  const addEdge = useCallback((edge: WorkflowEdge) => {
    setEdges((eds) => [...eds, edge]);
  }, []);

  const setWorkflow = useCallback((nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    setNodes(nodes);
    setEdges(edges);
  }, []);

  const updateNode = useCallback(
    (nodeId: string, updates: Partial<WorkflowNode>) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId ? { ...node, ...updates } : node
        )
      );
    },
    []
  );

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) =>
      eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    );
  }, []);

  const deleteEdge = useCallback((edgeId: string) => {
    setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
  }, []);

  const clearWorkflow = useCallback(() => {
    setNodes([]);
    setEdges([]);
  }, []);

  return {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    addEdge,
    updateNode,
    deleteNode,
    deleteEdge,
    clearWorkflow,
    setWorkflow,
  };
}
