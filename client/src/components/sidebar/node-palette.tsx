import { Label } from "@/components/ui/label";
import { WorkflowNode } from "@shared/schema";
import {
  Globe,
  Clock,
  Mail,
  ArrowUpDown,
  Database,
  GitBranch,
  Pause,
} from "lucide-react";

interface NodePaletteProps {
  onNodeAdd: (node: WorkflowNode) => void;
}

const nodeTemplates = [
  {
    category: "Triggers",
    nodes: [
      {
        type: "webhook" as const,
        label: "Webhook",
        description: "Triggered by HTTP requests",
        icon: Globe,
        color: "blue",
      },
      {
        type: "schedule" as const,
        label: "Schedule",
        description: "Run at specific times",
        icon: Clock,
        color: "green",
      },
    ],
  },
  {
    category: "Actions",
    nodes: [
      {
        type: "email" as const,
        label: "Send Email",
        description: "Send email notifications",
        icon: Mail,
        color: "red",
      },
      {
        type: "http" as const,
        label: "HTTP Request",
        description: "Make API calls",
        icon: ArrowUpDown,
        color: "purple",
      },
      {
        type: "database" as const,
        label: "Database",
        description: "Store or retrieve data",
        icon: Database,
        color: "yellow",
      },
    ],
  },
  {
    category: "Logic",
    nodes: [
      {
        type: "condition" as const,
        label: "Condition",
        description: "If/then logic",
        icon: GitBranch,
        color: "orange",
      },
      {
        type: "delay" as const,
        label: "Delay",
        description: "Wait before continuing",
        icon: Pause,
        color: "indigo",
      },
    ],
  },
];

export default function NodePalette({ onNodeAdd }: NodePaletteProps) {
  const handleNodeDragStart = (
    event: React.DragStart,
    nodeType: string
  ) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const createNode = (nodeType: WorkflowNode["type"], label: string) => {
    const nodeId = `${nodeType}-${Date.now()}`;
    const node: WorkflowNode = {
      id: nodeId,
      type: nodeType,
      position: { x: 300, y: 200 },
      data: {
        title: label,
        config: getDefaultConfig(nodeType),
      },
      label,
    };
    onNodeAdd(node);
  };

  const getDefaultConfig = (nodeType: WorkflowNode["type"]) => {
    switch (nodeType) {
      case "webhook":
        return { endpoint: "/api/webhook", method: "POST" };
      case "schedule":
        return { cron: "0 9 * * 1-5", timezone: "UTC" };
      case "email":
        return { to: "", subject: "", template: "" };
      case "http":
        return { url: "", method: "GET", headers: {} };
      case "database":
        return { operation: "insert", table: "", data: {} };
      case "condition":
        return { condition: "", trueAction: "", falseAction: "" };
      case "delay":
        return { duration: 5, unit: "minutes" };
      default:
        return {};
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4">
        <Label className="text-sm font-semibold text-foreground mb-4 block">
          Node Library
        </Label>

        {nodeTemplates.map((category) => (
          <div key={category.category} className="mb-6">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
              {category.category}
            </h4>
            <div className="space-y-2">
              {category.nodes.map((node) => {
                const IconComponent = node.icon;
                return (
                  <div
                    key={node.type}
                    className="draggable-node p-3 bg-card border-2 border-dashed border-border rounded-lg cursor-move hover:border-primary transition-colors"
                    draggable
                    onDragStart={(e) => handleNodeDragStart(e, node.type)}
                    onClick={() => createNode(node.type, node.label)}
                  >
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-6 h-6 rounded flex items-center justify-center workflow-node-icon node-${node.type}`}
                      >
                        <IconComponent className="w-3 h-3" />
                      </div>
                      <span className="text-sm font-medium">{node.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {node.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
