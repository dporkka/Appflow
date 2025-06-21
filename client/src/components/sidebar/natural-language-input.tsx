import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Wand2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface NaturalLanguageInputProps {
  projectId: number;
  onWorkflowGenerated: (workflow: any) => void;
}

export default function NaturalLanguageInput({
  projectId,
  onWorkflowGenerated,
}: NaturalLanguageInputProps) {
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  const generateWorkflowMutation = useMutation({
    mutationFn: async (description: string) => {
      const response = await fetch("/api/workflows/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, projectId }),
      });
      if (!response.ok) throw new Error("Failed to generate workflow");
      return response.json();
    },
    onSuccess: (workflow) => {
      onWorkflowGenerated(workflow);
      setDescription("");
      toast({
        title: "Workflow Generated",
        description: `Successfully created "${workflow.name}" workflow.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: "Failed to generate workflow from description.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!description.trim()) {
      toast({
        title: "Description Required",
        description: "Please describe what you want to automate.",
        variant: "destructive",
      });
      return;
    }
    generateWorkflowMutation.mutate(description);
  };

  return (
    <div className="p-6 sidebar-section">
      <Label className="text-sm font-semibold text-foreground mb-3 block">
        Describe Your Automation
      </Label>
      <Textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Describe what you want to automate in plain English..."
        className="w-full h-24 resize-none focus:ring-2 focus:ring-primary focus:border-transparent"
      />
      <Button
        onClick={handleGenerate}
        disabled={generateWorkflowMutation.isPending || !description.trim()}
        className="w-full mt-3 bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {generateWorkflowMutation.isPending ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Wand2 className="w-4 h-4 mr-2" />
        )}
        Generate Workflow
      </Button>
    </div>
  );
}
