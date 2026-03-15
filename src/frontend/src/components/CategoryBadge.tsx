import { Badge } from "@/components/ui/badge";

const categoryStyles: Record<string, string> = {
  scholarship: "bg-[oklch(0.85_0.12_250)] text-[oklch(0.25_0.12_250)] border-0",
  fellowship: "bg-[oklch(0.85_0.10_290)] text-[oklch(0.28_0.12_290)] border-0",
  job: "bg-[oklch(0.88_0.12_155)] text-[oklch(0.28_0.12_155)] border-0",
  training: "bg-[oklch(0.88_0.14_68)] text-[oklch(0.28_0.12_55)] border-0",
  "Mental Health":
    "bg-[oklch(0.85_0.10_290)] text-[oklch(0.28_0.12_290)] border-0",
  "Sexual Health":
    "bg-[oklch(0.85_0.12_12)] text-[oklch(0.28_0.12_12)] border-0",
  Nutrition: "bg-[oklch(0.88_0.12_155)] text-[oklch(0.28_0.12_155)] border-0",
  Fitness: "bg-[oklch(0.88_0.14_68)] text-[oklch(0.28_0.12_55)] border-0",
  General: "bg-[oklch(0.88_0.03_80)] text-[oklch(0.35_0.04_65)] border-0",
};

interface CategoryBadgeProps {
  label: string;
}

export function CategoryBadge({ label }: CategoryBadgeProps) {
  const style = categoryStyles[label] ?? categoryStyles.General;
  return (
    <Badge
      className={`${style} text-[11px] font-semibold px-2 py-0.5 capitalize`}
    >
      {label}
    </Badge>
  );
}
