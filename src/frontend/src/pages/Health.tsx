import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { HealthArticle } from "../backend.d";
import { CategoryBadge } from "../components/CategoryBadge";
import { HealthArticleForm } from "../components/HealthArticleForm";
import {
  useCreateHealthArticle,
  useDeleteHealthArticle,
  useHealthArticles,
  useUpdateHealthArticle,
} from "../hooks/useQueries";

const TOPICS = [
  "All",
  "Mental Health",
  "Sexual Health",
  "Nutrition",
  "Fitness",
  "General",
];

interface HealthProps {
  isAdmin: boolean;
}

export function Health({ isAdmin }: HealthProps) {
  const [topicFilter, setTopicFilter] = useState("All");
  const [selectedArticle, setSelectedArticle] = useState<HealthArticle | null>(
    null,
  );
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState<HealthArticle | null>(
    null,
  );

  const { data: articles, isLoading } = useHealthArticles();
  const createMutation = useCreateHealthArticle();
  const updateMutation = useUpdateHealthArticle();
  const deleteMutation = useDeleteHealthArticle();

  const filtered = (articles ?? []).filter(
    (a) => topicFilter === "All" || a.topic === topicFilter,
  );

  const handleCreate = async (data: {
    title: string;
    body: string;
    topic: string;
  }) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success("Article created!");
      setShowForm(false);
    } catch {
      toast.error("Failed to create article.");
    }
  };

  const handleUpdate = async (data: {
    title: string;
    body: string;
    topic: string;
  }) => {
    if (!editingArticle) return;
    try {
      await updateMutation.mutateAsync({ id: editingArticle.id, ...data });
      toast.success("Article updated successfully!");
      setEditingArticle(null);
    } catch {
      toast.error("Failed to update article.");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Article deleted.");
      setSelectedArticle(null);
    } catch {
      toast.error("Failed to delete.");
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm px-4 pt-5 pb-3 border-b border-border/40">
        <h1 className="font-display text-xl font-bold text-foreground mb-3">
          Health Hub
        </h1>
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          data-ocid="health.filter.tab"
        >
          {TOPICS.map((topic) => (
            <button
              type="button"
              key={topic}
              data-ocid="health.filter.tab"
              onClick={() => setTopicFilter(topic)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                topicFilter === topic
                  ? "bg-secondary text-secondary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Articles list */}
      <div className="px-4 pt-4 space-y-3">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className="h-28 w-full rounded-2xl"
                data-ocid="health.loading_state"
              />
            ))}
          </>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="health.empty_state"
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <span className="text-2xl">💚</span>
            </div>
            <p className="font-display font-bold text-foreground">
              No articles yet
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Check back soon for health content.
            </p>
          </div>
        ) : (
          filtered.map((article, idx) => (
            <motion.div
              key={article.id.toString()}
              data-ocid={`health.item.${idx + 1}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card
                className="rounded-2xl shadow-card border-border/50 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedArticle(article)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CategoryBadge label={article.topic} />
                      <h3 className="font-display font-bold text-foreground text-sm mt-1.5 line-clamp-2">
                        {article.title}
                      </h3>
                      <p className="text-muted-foreground text-xs mt-1 line-clamp-3">
                        {article.body}
                      </p>
                    </div>
                    <div className="flex items-center ml-2">
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            data-ocid={`health.edit_button.${idx + 1}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingArticle(article);
                            }}
                            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          <button
                            type="button"
                            data-ocid={`health.delete_button.${idx + 1}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(article.id);
                            }}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                          >
                            {deleteMutation.isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            )}
                          </button>
                        </>
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground ml-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* FAB for admin */}
      {isAdmin && (
        <button
          type="button"
          data-ocid="health.add_button"
          onClick={() => setShowForm(true)}
          className="fixed bottom-24 right-4 w-14 h-14 rounded-full bg-secondary text-secondary-foreground shadow-fab flex items-center justify-center z-40 hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Article detail */}
      <Sheet
        open={!!selectedArticle}
        onOpenChange={(o) => !o && setSelectedArticle(null)}
      >
        <SheetContent
          side="bottom"
          className="h-[88vh] rounded-t-3xl"
          data-ocid="health.detail.panel"
        >
          {selectedArticle && (
            <div className="overflow-y-auto h-full pb-8">
              <SheetHeader className="mb-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <CategoryBadge label={selectedArticle.topic} />
                  {isAdmin && (
                    <button
                      type="button"
                      data-ocid="health.detail.edit_button"
                      onClick={() => {
                        const article = selectedArticle;
                        setSelectedArticle(null);
                        setEditingArticle(article);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/70 transition-colors text-xs font-semibold text-foreground shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>
                <SheetTitle className="font-display text-xl text-left leading-snug">
                  {selectedArticle.title}
                </SheetTitle>
              </SheetHeader>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {selectedArticle.body}
              </p>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Create form */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent
          side="bottom"
          className="h-[90vh] rounded-t-3xl overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display">New Health Article</SheetTitle>
          </SheetHeader>
          <HealthArticleForm
            key="create"
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            isLoading={createMutation.isPending}
          />
        </SheetContent>
      </Sheet>

      {/* Edit form */}
      <Sheet
        open={!!editingArticle}
        onOpenChange={(o) => !o && setEditingArticle(null)}
      >
        <SheetContent
          side="bottom"
          className="h-[90vh] rounded-t-3xl overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display">Edit Article</SheetTitle>
          </SheetHeader>
          {editingArticle && (
            <HealthArticleForm
              key={editingArticle.id.toString()}
              initial={editingArticle}
              onSubmit={handleUpdate}
              onCancel={() => setEditingArticle(null)}
              isLoading={updateMutation.isPending}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
