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
        className="border-primary/20 bg-primary/10 text-primary"
      >
        {icon}
        {badge}
      </Badge>
      <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
