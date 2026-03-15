import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Briefcase,
  Heart,
  MessageCircleQuestion,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import type { Tab } from "../components/BottomNav";
import { CategoryBadge } from "../components/CategoryBadge";
import { useOpportunities } from "../hooks/useQueries";

interface HomeProps {
  onTabChange: (tab: Tab) => void;
}

export function Home({ onTabChange }: HomeProps) {
  const { data: opportunities, isLoading } = useOpportunities();
  const featured = opportunities?.slice(0, 3) ?? [];

  return (
    <div className="pb-24 animate-fade-in" data-ocid="home.section">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div
          className="relative h-56 sm:h-64 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-youthlink.dim_800x400.jpg')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.22_0.04_55/0.55)] to-[oklch(0.22_0.04_55/0.85)]" />
          <div className="relative h-full flex flex-col justify-end p-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-primary fill-primary" />
                <span className="text-primary text-xs font-semibold uppercase tracking-wider">
                  YouthLink Africa
                </span>
              </div>
              <h1 className="font-display text-white text-2xl sm:text-3xl font-bold leading-tight">
                Empowering Africa's Youth —{" "}
                <span className="text-primary">One Opportunity</span> at a Time
              </h1>
              <p className="text-white/80 text-sm mt-2">
                Scholarships, fellowships, jobs, health resources & more.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="px-4 pt-5">
        <h2 className="font-display text-lg font-bold text-foreground mb-3">
          Quick Access
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <button
              type="button"
              data-ocid="home.health.link"
              onClick={() => onTabChange("health")}
              className="w-full rounded-2xl p-4 text-left bg-[oklch(0.88_0.12_155)] hover:bg-[oklch(0.82_0.14_155)] transition-colors"
            >
              <Heart className="w-6 h-6 text-[oklch(0.35_0.14_155)] mb-2" />
              <div className="font-display font-bold text-[oklch(0.25_0.12_155)] text-sm">
                Health Hub
              </div>
              <div className="text-[oklch(0.35_0.10_155)] text-xs mt-0.5">
                Articles & tips for your wellbeing
              </div>
            </button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <button
              type="button"
              data-ocid="home.qa.link"
              onClick={() => onTabChange("qa")}
              className="w-full rounded-2xl p-4 text-left bg-[oklch(0.88_0.14_68)] hover:bg-[oklch(0.82_0.16_68)] transition-colors"
            >
              <MessageCircleQuestion className="w-6 h-6 text-[oklch(0.35_0.14_55)] mb-2" />
              <div className="font-display font-bold text-[oklch(0.25_0.12_55)] text-sm">
                Anonymous Q&A
              </div>
              <div className="text-[oklch(0.38_0.10_55)] text-xs mt-0.5">
                Ask freely, get guidance
              </div>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Featured Opportunities */}
      <div className="px-4 pt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-foreground">
            Featured Opportunities
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-primary text-xs font-semibold"
            onClick={() => onTabChange("opportunities")}
          >
            See all <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-2xl" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground text-sm">
            No opportunities yet. Check back soon!
          </div>
        ) : (
          <div className="space-y-3">
            {featured.map((opp, idx) => (
              <motion.div
                key={opp.id.toString()}
                data-ocid={`home.opportunity.item.${idx + 1}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.08 }}
              >
                <Card
                  className="rounded-2xl shadow-card border-border/50 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onTabChange("opportunities")}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <CategoryBadge label={opp.category} />
                        </div>
                        <h3 className="font-display font-bold text-foreground text-sm leading-snug line-clamp-2">
                          {opp.title}
                        </h3>
                        <p className="text-muted-foreground text-xs mt-1 line-clamp-2">
                          {opp.description}
                        </p>
                      </div>
                      <Briefcase className="w-8 h-8 text-primary/40 shrink-0 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-xs text-muted-foreground">
                        Deadline:{" "}
                      </span>
                      <span className="text-xs font-semibold text-accent">
                        {opp.deadline}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-8 px-4 pb-2 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
