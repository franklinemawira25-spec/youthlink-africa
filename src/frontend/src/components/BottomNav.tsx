import { Briefcase, Heart, Home, MessageCircleQuestion } from "lucide-react";
import { motion } from "motion/react";

export type Tab = "home" | "opportunities" | "health" | "qa";

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const tabs: {
  id: Tab;
  label: string;
  Icon: React.FC<{ size?: number; className?: string }>;
}[] = [
  { id: "home", label: "Home", Icon: Home },
  { id: "opportunities", label: "Opportunities", Icon: Briefcase },
  { id: "health", label: "Health", Icon: Heart },
  { id: "qa", label: "Q&A", Icon: MessageCircleQuestion },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-safe shadow-[0_-2px_16px_rgba(0,0,0,0.08)]">
      <div className="flex items-stretch justify-around max-w-lg mx-auto">
        {tabs.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`${id}.tab`}
              onClick={() => onTabChange(id)}
              className="flex flex-col items-center justify-center flex-1 py-3 gap-1 relative transition-colors duration-200"
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="bottom-nav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.4 }}
                />
              )}
              <Icon
                size={22}
                className={isActive ? "text-primary" : "text-muted-foreground"}
              />
              <span
                className={`text-[11px] font-medium ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
