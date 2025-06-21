import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Play, Loader2 } from "lucide-react";
import { WorkflowNode } from "@shared/schema";

interface PropertiesPanelProps {
  selectedNode: WorkflowNode | null;
  onNodeUpdate: (nodeId: string, updates: Partial<WorkflowNode>) => void;
  onTest: (input: any) => void;
  isTestRunning: boolean;
  execution?: any;
}

export default function PropertiesPanel({
  selectedNode,
  onNodeUpdate,
  onTest,
  isTestRunning,
  execution,
}: PropertiesPanelProps) {
  const [testInput, setTestInput] = useState("{}");
  const [nodeData, setNodeData] = useState<any>({});

  useEffect(() => {
    if (selectedNode) {
      setNodeData(selectedNode.data || {});
    }
  }, [selectedNode]);

  const handleInputChange = (field: string, value: any) => {
    const newData = { ...nodeData, [field]: value };
    setNodeData(newData);
    
    if (selectedNode) {
      onNodeUpdate(selectedNode.id, {
        data: newData,
      });
    }
  };

  const handleConfigChange = (field: string, value: any) => {
    const newConfig = { ...nodeData.config, [field]: value };
    const newData = { ...nodeData, config: newConfig };
    setNodeData(newData);
    
    if (selectedNode) {
      onNodeUpdate(selectedNode.id, {
        data: newData,
      });
    }
  };

  const handleRunTest = () => {
    try {
      const input = JSON.parse(testInput);
      onTest(input);
    } catch (error) {
      console.error("Invalid JSON input:", error);
    }
  };

  const renderNodeProperties = () => {
    if (!selectedNode) {
      return (
        <div className="text-center text-muted-foreground py-8">
          <p>Select a node to edit its properties</p>
        </div>
      );
    }

    const config = nodeData.config || {};

    return (
      <div className="space-y-4">
        {/* Basic Properties */}
        <div>
          <Label className="text-xs font-medium text-muted-foreground mb-1 block">
            Node Name
          </Label>
          <Input
            value={nodeData.title || selectedNode.label}
            onChange={(e) => handleInputChange("title", e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Node-specific configuration */}
        {selectedNode.type === "webhook" && (
          <>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Endpoint
              </Label>
              <Input
                value={config.endpoint || ""}
                onChange={(e) => handleConfigChange("endpoint", e.target.value)}
                placeholder="/api/webhook"
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Method
              </Label>
              <Select
                value={config.method || "POST"}
                onValueChange={(value) => handleConfigChange("method", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {selectedNode.type === "email" && (
          <>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                To
              </Label>
              <Input
                value={config.to || ""}
                onChange={(e) => handleConfigChange("to", e.target.value)}
                placeholder="{customer.email}"
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Subject
              </Label>
              <Input
                value={config.subject || ""}
                onChange={(e) => handleConfigChange("subject", e.target.value)}
                placeholder="Your order #{order.id} has been confirmed"
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Template
              </Label>
              <Select
                value={config.template || ""}
                onValueChange={(value) => handleConfigChange("template", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Select template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="order-confirmation">Order Confirmation</SelectItem>
                  <SelectItem value="premium-order">Premium Order</SelectItem>
                  <SelectItem value="standard-order">Standard Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {selectedNode.type === "condition" && (
          <>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Condition
              </Label>
              <Input
                value={config.condition || ""}
                onChange={(e) => handleConfigChange("condition", e.target.value)}
                placeholder="order.total > 100"
                className="text-sm"
              />
            </div>
          </>
        )}

        {selectedNode.type === "http" && (
          <>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                URL
              </Label>
              <Input
                value={config.url || ""}
                onChange={(e) => handleConfigChange("url", e.target.value)}
                placeholder="https://api.example.com/endpoint"
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Method
              </Label>
              <Select
                value={config.method || "GET"}
                onValueChange={(value) => handleConfigChange("method", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {selectedNode.type === "delay" && (
          <>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Duration
              </Label>
              <Input
                type="number"
                value={config.duration || 5}
                onChange={(e) => handleConfigChange("duration", parseInt(e.target.value))}
                className="text-sm"
              />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">
                Unit
              </Label>
              <Select
                value={config.unit || "minutes"}
                onValueChange={(value) => handleConfigChange("unit", value)}
              >
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds">Seconds</SelectItem>
                  <SelectItem value="minutes">Minutes</SelectItem>
                  <SelectItem value="hours">Hours</SelectItem>
                  <SelectItem value="days">Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Properties Section */}
      <div className="p-6 sidebar-section">
        <Label className="text-sm font-semibold text-foreground mb-4 block">
          Node Properties
        </Label>
        {renderNodeProperties()}
      </div>

      {/* Testing Section */}
      <div className="flex-1 p-6">
        <Label className="text-sm font-semibold text-foreground mb-4 block">
          Workflow Testing
        </Label>

        {/* Test Input */}
        <div className="mb-4">
          <Label className="text-xs font-medium text-muted-foreground mb-2 block">
            Test Data
          </Label>
          <Textarea
            value={testInput}
            onChange={(e) => setTestInput(e.target.value)}
            className="w-full h-32 font-mono text-sm resize-none"
            placeholder={JSON.stringify(
              {
                order: {
                  id: "ORD-12345",
                  total: 149.99,
                  customer: {
                    email: "john@example.com",
                    name: "John Doe",
                  },
                },
              },
              null,
              2
            )}
          />
        </div>

        {/* Test Button */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Test Results
            </Label>
            <Button
              onClick={handleRunTest}
              disabled={isTestRunning}
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {isTestRunning ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Play className="w-3 h-3 mr-1" />
              )}
              Run Test
            </Button>
          </div>

          {/* Test Results */}
          {execution && (
            <div className="bg-muted rounded-lg p-3 text-xs">
              <div className="flex items-center space-x-2 mb-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    execution.status === "success"
                      ? "bg-green-500"
                      : execution.status === "error"
                      ? "bg-red-500"
                      : "bg-yellow-500"
                  }`}
                />
                <span
                  className={`font-medium ${
                    execution.status === "success"
                      ? "text-green-700"
                      : execution.status === "error"
                      ? "text-red-700"
                      : "text-yellow-700"
                  }`}
                >
                  {execution.status === "success"
                    ? "Test Passed"
                    : execution.status === "error"
                    ? "Test Failed"
                    : "Test Running"}
                </span>
              </div>
              <div className="space-y-1 text-muted-foreground">
                {execution.logs?.map((log: string, index: number) => (
                  <p key={index}>✓ {log}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Execution Log */}
        <div>
          <Label className="text-xs font-medium text-muted-foreground mb-2 block">
            Execution Log
          </Label>
          <div className="bg-gray-900 text-green-400 rounded-lg p-3 text-xs font-mono h-24 overflow-y-auto">
            {execution?.logs?.length > 0 ? (
              <div className="space-y-1">
                {execution.logs.map((log: string, index: number) => (
                  <p key={index}>
                    [{new Date().toLocaleTimeString()}] {log}
                  </p>
                ))}
              </div>
            ) : (
              <p>[No execution logs yet]</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
