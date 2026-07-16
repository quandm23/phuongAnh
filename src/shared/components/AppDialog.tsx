"use client";

import type { ReactNode } from "react";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogContentProps,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type AppDialogSize = "sm" | "md" | "lg" | "xl" | "media";

const sizeClassName: Record<AppDialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-2xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  media: "max-w-6xl",
};

interface AppDialogContentProps extends DialogContentProps {
  layout?: "center" | "fullscreen";
  size?: AppDialogSize;
}

export function AppDialogContent({
  layout = "center",
  size = "md",
  className,
  children,
  ...props
}: AppDialogContentProps) {
  return (
    <DialogContent
      layout={layout}
      className={cn(
        "max-h-[92dvh] overflow-hidden rounded-4xl border border-border bg-card p-0 shadow-card",
        layout === "fullscreen" ? "max-h-dvh" : sizeClassName[size],
        className,
      )}
      {...props}
    >
      {children}
    </DialogContent>
  );
}

export function AppDialogHeader({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <DialogHeader className={cn("px-6 pt-6 text-left md:px-8 md:pt-8", className)}>{children}</DialogHeader>;
}

export function AppDialogTitle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <DialogTitle className={cn("text-h4 font-bold tracking-title text-foreground", className)}>{children}</DialogTitle>;
}

export function AppDialogDescription({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <DialogDescription className={cn("text-body-sm leading-relaxed text-muted-foreground", className)}>
      {children}
    </DialogDescription>
  );
}

export function AppDialogBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("max-h-[calc(92dvh-9rem)] overflow-y-auto px-6 py-6 md:px-8", className)}>{children}</div>;
}

export function AppDialogFooter({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <DialogFooter className={cn("gap-2 border-t border-border px-6 py-5 sm:space-x-0 md:px-8", className)}>
      {children}
    </DialogFooter>
  );
}
