import { memo } from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Globe,
  Clock,
  Mail,
  ArrowUpDown,
  Database,
  GitBranch,
  Pause,
} from "lucide-react";

const nodeIcons = {
  webhook: Globe,
  schedule: Clock,
  email: Mail,
  http: ArrowUpDown,
  database: Database,
  condition: GitBranch,
  delay: Pause,
};

interface WorkflowNodeData {
  title: string;
  nodeType: keyof typeof nodeIcons;
  config?: Record<string, any>;
  onDelete: () => void;
}

function WorkflowNode({ data, selected }: NodeProps<WorkflowNodeData>) {
  const IconComponent = nodeIcons[data.nodeType];
  const config = data.config || {};

  const getNodeContent = () => {
    switch (data.nodeType) {
      case "webhook":
        return (
          <div className="workflow-node-content">
            <p>Endpoint: {config.endpoint || "/api/webhook"}</p>
            <p>Method: {config.method || "POST"}</p>
          </div>
        );
      case "schedule":
        return (
          <div className="workflow-node-content">
            <p>Schedule: {config.cron || "0 9 * * 1-5"}</p>
            <p>Timezone: {config.timezone || "UTC"}</p>
          </div>
        );
      case "email":
        return (
          <div className="workflow-node-content">
            <p>To: {config.to || "{customer.email}"}</p>
            <p>Template: {config.template || "Order Confirmation"}</p>
          </div>
        );
      case "http":
        return (
          <div className="workflow-node-content">
            <p>URL: {config.url || "https://api.example.com"}</p>
            <p>Method: {config.method || "GET"}</p>
          </div>
        );
      case "database":
        return (
          <div className="workflow-node-content">
            <p>Operation: {config.operation || "insert"}</p>
            <p>Table: {config.table || "orders"}</p>
          </div>
        );
      case "condition":
        return (
          <div className="workflow-node-content">
            <p>If: {config.condition || "order.total > $100"}</p>
            <p>Then: Premium flow</p>
            <p>Else: Standard flow</p>
          </div>
        );
      case "delay":
        return (
          <div className="workflow-node-content">
            <p>Duration: {config.duration || 5} {config.unit || "minutes"}</p>
          </div>
        );
      default:
        return null;
    }
  };

  const getStatusIndicator = () => {
    // This would be based on actual execution status
    if (data.nodeType === "webhook") {
      return <div className="status-active"><i className="fas fa-check mr-1"></i>Active</div>;
    }
    if (data.nodeType === "database") {
      return <div className="status-processing"><i className="fas fa-clock mr-1"></i>Processing</div>;
    }
    return null;
  };

  return (
    <div className={`workflow-node bg-card border-2 rounded-lg shadow-lg ${
      selected ? 'border-primary' : 'border-border'
    } node-${data.nodeType}`}>
      {/* Delete Button */}
      {selected && (
        <Button
          variant="destructive"
          size="sm"
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
          onClick={data.onDelete}
        >
          <X className="w-3 h-3" />
        </Button>
      )}

      {/* Input Handle */}
      {data.nodeType !== "webhook" && data.nodeType !== "schedule" && (
        <Handle
          type="target"
          position={Position.Left}
          className="react-flow__handle"
        />
      )}

      {/* Node Header */}
      <div className="workflow-node-header">
        <div className={`workflow-node-icon node-${data.nodeType}`}>
          <IconComponent className="w-4 h-4" />
        </div>
        <div>
          <h4 className="workflow-node-title">{data.title}</h4>
          <p className="workflow-node-type">{data.nodeType}</p>
        </div>
      </div>

      {/* Node Content */}
      {getNodeContent()}

      {/* Status Indicator */}
      <div className="mt-2">
        {getStatusIndicator()}
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="react-flow__handle"
      />
    </div>
  );
}

export default memo(WorkflowNode);
