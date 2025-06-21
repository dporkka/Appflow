import { useCallback, useRef } from "react";
import ReactFlow, {
  Controls,
  Background,
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  ReactFlowInstance,
  ConnectionMode,
} from "reactflow";
import "reactflow/dist/style.css";
import WorkflowNode from "./nodes/workflow-node";
import { WorkflowNode as WorkflowNodeType, WorkflowEdge } from "@shared/schema";
import { ZoomIn, ZoomOut, Maximize } from "lucide-react";
import { Button } from "@/components/ui/button";

// Define nodeTypes outside component to prevent recreation on each render
const nodeTypes = {
  workflowNode: WorkflowNode,
};

interface WorkflowCanvasProps {
  nodes: WorkflowNodeType[];
  edges: WorkflowEdge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  onNodeSelect: (nodeId: string | null) => void;
  onNodeDelete: (nodeId: string) => void;
  onEdgeDelete: (edgeId: string) => void;
}

export default function WorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeSelect,
  onNodeDelete,
  onEdgeDelete,
}: WorkflowCanvasProps) {
  const reactFlowInstance = useRef<ReactFlowInstance | null>(null);

  // Convert our workflow nodes to React Flow nodes
  const reactFlowNodes: Node[] = nodes.map((node) => ({
    id: node.id,
    type: "workflowNode",
    position: node.position,
    data: {
      ...node.data,
      nodeType: node.type,
      onDelete: () => onNodeDelete(node.id),
    },
  }));

  // Convert our workflow edges to React Flow edges
  const reactFlowEdges: Edge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: "smoothstep",
    animated: true,
  }));

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      onNodeSelect(node.id);
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  const onInit = useCallback((instance: ReactFlowInstance) => {
    reactFlowInstance.current = instance;
  }, []);

  const handleZoomIn = useCallback(() => {
    reactFlowInstance.current?.zoomIn();
  }, []);

  const handleZoomOut = useCallback(() => {
    reactFlowInstance.current?.zoomOut();
  }, []);

  const handleFitView = useCallback(() => {
    reactFlowInstance.current?.fitView({ padding: 0.2 });
  }, []);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "Delete" || event.key === "Backspace") {
        const selectedNodes = reactFlowNodes.filter((node) => node.selected);
        const selectedEdges = reactFlowEdges.filter((edge) => edge.selected);

        selectedNodes.forEach((node) => onNodeDelete(node.id));
        selectedEdges.forEach((edge) => onEdgeDelete(edge.id));
      }
    },
    [reactFlowNodes, reactFlowEdges, onNodeDelete, onEdgeDelete]
  );

  return (
    <div className="h-full w-full relative workflow-canvas" onKeyDown={onKeyDown} tabIndex={0} style={{ minHeight: '600px' }}>
      {/* Canvas Controls */}
      <div className="canvas-controls">
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomIn}
          className="canvas-control-btn"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomOut}
          className="canvas-control-btn"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleFitView}
          className="canvas-control-btn"
        >
          <Maximize className="w-4 h-4" />
        </Button>
      </div>

      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onInit={onInit}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        className="workflow-flow"
        style={{ width: '100%', height: '100%' }}
      >
        <Background gap={16} size={1} color="#A0AEC0" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
