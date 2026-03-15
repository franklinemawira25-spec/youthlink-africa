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
import type { HealthArticle } from "../backend.d";

const HEALTH_TOPICS = [
  "Mental Health",
  "Sexual Health",
  "Nutrition",
  "Fitness",
  "General",
];

interface HealthArticleFormProps {
  initial?: HealthArticle;
  onSubmit: (data: {
    title: string;
    body: string;
    topic: string;
  }) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export function HealthArticleForm({
  initial,
  onSubmit,
  onCancel,
  isLoading,
}: HealthArticleFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [topic, setTopic] = useState(initial?.topic ?? HEALTH_TOPICS[0]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({ title, body, topic });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="health-title">Title</Label>
        <Input
          id="health-title"
          data-ocid="health.input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title..."
          required
        />
      </div>
      <div className="space-y-1">
        <Label>Topic</Label>
        <Select value={topic} onValueChange={setTopic}>
          <SelectTrigger data-ocid="health.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HEALTH_TOPICS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="health-body">Content</Label>
        <Textarea
          id="health-body"
          data-ocid="health.textarea"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write the article content..."
          rows={8}
          required
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          data-ocid="health.cancel_button"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={isLoading}
          data-ocid="health.save_button"
        >
          {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {initial ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}
