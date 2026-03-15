import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { type Opportunity, OpportunityCategory } from "../backend.d";

interface OpportunityFormProps {
  initial?: Opportunity;
  onSubmit: (data: {
    title: string;
    description: string;
    category: OpportunityCategory;
    deadline: string;
    applicationLink: string;
  }) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function OpportunityForm({
  initial,
  onSubmit,
  onCancel,
  isLoading,
}: OpportunityFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<OpportunityCategory>(
    initial?.category ?? OpportunityCategory.scholarship,
  );
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [applicationLink, setApplicationLink] = useState(
    initial?.applicationLink ?? "",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ title, description, category, deadline, applicationLink });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="opp-title">Title</Label>
        <Input
          id="opp-title"
          data-ocid="opportunities.input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Gates Scholarship 2026"
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-desc">Description</Label>
        <Textarea
          id="opp-desc"
          data-ocid="opportunities.textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the opportunity..."
          rows={4}
          required
        />
      </div>
      <div className="space-y-1">
        <Label>Category</Label>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as OpportunityCategory)}
        >
          <SelectTrigger data-ocid="opportunities.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.values(OpportunityCategory).map((cat) => (
              <SelectItem key={cat} value={cat} className="capitalize">
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-deadline">Deadline</Label>
        <Input
          id="opp-deadline"
          data-ocid="opportunities.deadline_input"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          placeholder="e.g., March 31, 2026"
          required
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="opp-link">Application Link</Label>
        <Input
          id="opp-link"
          data-ocid="opportunities.link_input"
          type="url"
          value={applicationLink}
          onChange={(e) => setApplicationLink(e.target.value)}
          placeholder="https://..."
          required
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          data-ocid="opportunities.cancel_button"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={isLoading}
          data-ocid="opportunities.save_button"
        >
          {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {initial ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
