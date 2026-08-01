import Link from "next/link";
import { cn } from "@do-kitu/ui/lib/utils";

const categoryIcons: Record<string, string> = {
  "Writing & Translation": "✍️",
  "Design & Graphics": "🎨",
  "Web Development": "💻",
  "Mobile Development": "📱",
  "Digital Marketing": "📈",
  "Video & Animation": "🎬",
  "Music & Audio": "🎵",
  Photography: "📷",
  "Data & Analytics": "📊",
  "Business & Finance": "💼",
  "AI & Machine Learning": "🤖",
  "Virtual Assistant": "🗂️",
};

const categoryTints = [
  "from-emerald-500/10 to-teal-500/5",
  "from-amber-500/10 to-orange-500/5",
  "from-sky-500/10 to-blue-500/5",
  "from-violet-500/10 to-purple-500/5",
  "from-rose-500/10 to-pink-500/5",
  "from-lime-500/10 to-green-500/5",
];

interface CategoryCardProps {
  id: string;
  name: string;
  icon?: string | null;
  count?: number;
  href?: string;
  index?: number;
  className?: string;
}

export function CategoryCard({
  id,
  name,
  icon,
  count,
  href,
  index = 0,
  className,
}: CategoryCardProps) {
  const emoji = icon || categoryIcons[name] || "✦";
  const tint = categoryTints[index % categoryTints.length];
  const link = href ?? `/browse?category=${id}`;

  return (
    <Link
      href={link}
      className={cn(
        "group relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl border border-border/70 bg-card p-4 shadow-kitu-xs transition-all duration-200 pressable hover:border-primary/25 hover:shadow-kitu-md",
        className
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-80 transition-opacity group-hover:opacity-100",
          tint
        )}
      />
      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-card/80 text-2xl shadow-kitu-xs ring-1 ring-border/50">
        <span aria-hidden>{emoji}</span>
      </div>
      <div className="relative min-w-0">
        <p className="truncate text-sm font-semibold leading-snug group-hover:text-primary">
          {name}
        </p>
        {typeof count === "number" && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {count} opening{count !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </Link>
  );
}

export { categoryIcons };
