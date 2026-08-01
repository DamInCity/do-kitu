import Link from "next/link";
import { cn } from "@do-kitu/ui/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ href = "/", className, size = "md" }: LogoProps) {
  const sizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  const content = (
    <span
      className={cn(
        "inline-flex items-baseline gap-0 font-display font-extrabold tracking-tight",
        sizes[size],
        className
      )}
    >
      <span className="text-primary">Do</span>
      <span className="text-foreground"> Kitu</span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="pressable focus-visible:rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-primary-foreground shadow-kitu-sm",
        className
      )}
      aria-hidden
    >
      DK
    </span>
  );
}
