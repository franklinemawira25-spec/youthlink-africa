import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Opportunity } from "../backend.d";
import { CategoryBadge } from "../components/CategoryBadge";
import { OpportunityForm } from "../components/OpportunityForm";
import {
  OpportunityCategory,
  useCreateOpportunity,
  useDeleteOpportunity,
  useOpportunities,
  useUpdateOpportunity,
} from "../hooks/useQueries";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Scholarships", value: OpportunityCategory.scholarship },
  { label: "Fellowships", value: OpportunityCategory.fellowship },
  { label: "Jobs", value: OpportunityCategory.job },
  { label: "Trainings", value: OpportunityCategory.training },
];

interface OpportunitiesProps {
  isAdmin: boolean;
}

export function Opportunities({ isAdmin }: OpportunitiesProps) {
  const [filter, setFilter] = useState("all");
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);

  const { data: opportunities, isLoading } = useOpportunities();
  const createMutation = useCreateOpportunity();
  const updateMutation = useUpdateOpportunity();
  const deleteMutation = useDeleteOpportunity();

  const filtered = (opportunities ?? []).filter(
    (o) => filter === "all" || o.category === filter,
  );

  const handleCreate = async (data: {
    title: string;
    description: string;
    category: OpportunityCategory;
    deadline: string;
    applicationLink: string;
  }) => {
    try {
      await createMutation.mutateAsync(data);
      toast.success("Opportunity created!");
      setShowForm(false);
    } catch {
      toast.error("Failed to create opportunity.");
    }
  };

  const handleUpdate = async (data: {
    title: string;
    description: string;
    category: OpportunityCategory;
    deadline: string;
    applicationLink: string;
  }) => {
    if (!editingOpp) return;
    try {
      await updateMutation.mutateAsync({ id: editingOpp.id, ...data });
      toast.success("Opportunity updated successfully!");
      setEditingOpp(null);
    } catch {
      toast.error("Failed to update opportunity.");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Opportunity deleted.");
      setSelectedOpp(null);
    } catch {
      toast.error("Failed to delete.");
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm px-4 pt-5 pb-3 border-b border-border/40">
        <h1 className="font-display text-xl font-bold text-foreground mb-3">
          Opportunities
        </h1>
        <div
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
          data-ocid="opportunities.filter.tab"
        >
          {FILTERS.map((f) => (
            <button
              type="button"
              key={f.value}
              data-ocid="opportunities.filter.tab"
              onClick={() => setFilter(f.value)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === f.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-muted/70"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="px-4 pt-4 space-y-3">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton
                key={i}
                className="h-32 w-full rounded-2xl"
                data-ocid="opportunities.loading_state"
              />
            ))}
          </>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="opportunities.empty_state"
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <span className="text-2xl">🎓</span>
            </div>
            <p className="font-display font-bold text-foreground">
              No opportunities found
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Try a different category filter.
            </p>
          </div>
        ) : (
          filtered.map((opp, idx) => (
            <motion.div
              key={opp.id.toString()}
              data-ocid={`opportunities.item.${idx + 1}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card
                className="rounded-2xl shadow-card border-border/50 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedOpp(opp)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CategoryBadge label={opp.category} />
                      <h3 className="font-display font-bold text-foreground text-sm mt-1.5 line-clamp-2">
                        {opp.title}
                      </h3>
                      <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                        {opp.description}
                      </p>
                      <p className="text-xs text-accent font-semibold mt-2">
                        Deadline: {opp.deadline}
                      </p>
                    </div>
                    {isAdmin && (
                      <div className="flex gap-1 ml-2">
                        <button
                          type="button"
                          data-ocid={`opportunities.edit_button.${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingOpp(opp);
                          }}
                          className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button
                          type="button"
                          data-ocid={`opportunities.delete_button.${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(opp.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          )}
                        </button>
                      </div>
                    )}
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
          data-ocid="opportunities.add_button"
          onClick={() => setShowForm(true)}
          className="fixed bottom-24 right-4 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-fab flex items-center justify-center z-40 hover:scale-105 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      {/* Detail sheet */}
      <Sheet
        open={!!selectedOpp}
        onOpenChange={(o) => !o && setSelectedOpp(null)}
      >
        <SheetContent
          side="bottom"
          className="h-[85vh] rounded-t-3xl"
          data-ocid="opportunities.detail.panel"
        >
          {selectedOpp && (
            <div className="overflow-y-auto h-full pb-8">
              <SheetHeader className="mb-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <CategoryBadge label={selectedOpp.category} />
                  {isAdmin && (
                    <button
                      type="button"
                      data-ocid="opportunities.detail.edit_button"
                      onClick={() => {
                        const opp = selectedOpp;
                        setSelectedOpp(null);
                        setEditingOpp(opp);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/70 transition-colors text-xs font-semibold text-foreground shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>
                <SheetTitle className="font-display text-xl text-left leading-snug">
                  {selectedOpp.title}
                </SheetTitle>
              </SheetHeader>
              <p className="text-sm text-foreground leading-relaxed mb-4">
                {selectedOpp.description}
              </p>
              <div className="bg-muted rounded-xl p-3 mb-6">
                <p className="text-xs text-muted-foreground">
                  Application Deadline
                </p>
                <p className="font-semibold text-accent text-sm mt-0.5">
                  {selectedOpp.deadline}
                </p>
              </div>
              <Button
                asChild
                className="w-full rounded-xl h-12 text-base font-semibold"
                data-ocid="opportunities.apply.button"
              >
                <a
                  href={selectedOpp.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  Apply Now <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Create form sheet */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent
          side="bottom"
          className="h-[90vh] rounded-t-3xl overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display">New Opportunity</SheetTitle>
          </SheetHeader>
          <OpportunityForm
            key="create"
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            isLoading={createMutation.isPending}
          />
        </SheetContent>
      </Sheet>

      {/* Edit form sheet */}
      <Sheet
        open={!!editingOpp}
        onOpenChange={(o) => !o && setEditingOpp(null)}
      >
        <SheetContent
          side="bottom"
          className="h-[90vh] rounded-t-3xl overflow-y-auto"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display">Edit Opportunity</SheetTitle>
          </SheetHeader>
          {editingOpp && (
            <OpportunityForm
              key={editingOpp.id.toString()}
              initial={editingOpp}
              onSubmit={handleUpdate}
              onCancel={() => setEditingOpp(null)}
              isLoading={updateMutation.isPending}
            />
          )}
        </SheetContent>
      </Sheet>

      <AnimatePresence />
    </div>
  );
}
