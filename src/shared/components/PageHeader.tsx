import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  badge: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  className?: string;
  align?: "left" | "center";
}

export function PageHeader({
  badge,
  title,
  description,
  icon,
  className,
  align = "left",
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "space-y-4",
        align === "center" && "mx-auto max-w-3xl text-center",
        className,
      )}
    >
      <Badge
        variant="outline"
        className="rounded-full border-border bg-primary-soft px-3 py-1 text-caption font-bold uppercase tracking-eyebrow text-primary"
      >
        {icon}
        {badge}
      </Badge>
      <h1 className="text-h2 text-foreground md:text-h1">
        {title}
      </h1>
      {description && (
        <p className="text-body-sm text-muted-foreground md:text-body">
          {description}
        </p>
      )}
    </div>
  );
}
