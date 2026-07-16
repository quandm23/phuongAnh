"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminStatGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4", className)}>{children}</div>;
}

export function AdminStatCard({
  label,
  value,
  helper,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  helper?: string;
  tone?: "default" | "primary" | "warning" | "danger";
}) {
  const toneClassName = {
    default: "bg-card text-foreground",
    primary: "bg-primary-soft/50 text-primary",
    warning: "bg-warning/10 text-warning",
    danger: "bg-destructive/10 text-destructive",
  }[tone];

  return (
    <div className={cn("rounded-3xl border border-border p-5 shadow-xs", toneClassName)}>
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-3 text-h2 font-bold tracking-title">{value}</p>
      {helper ? <p className="mt-2 text-caption font-semibold text-muted-foreground">{helper}</p> : null}
    </div>
  );
}

export function AdminCard({
  children,
  className,
  sticky,
}: {
  children: ReactNode;
  className?: string;
  sticky?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border bg-card p-5 shadow-xs",
        sticky && "xl:sticky xl:top-24",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AdminDetailField({
  label,
  value,
  highlight,
}: {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className={cn("rounded-2xl border border-border p-4", highlight ? "bg-primary-soft/35" : "bg-card")}>
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{label}</p>
      <div className="mt-2 text-body-sm font-semibold text-foreground">{value}</div>
    </div>
  );
}

export function AdminStatusBadge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-caption font-bold uppercase tracking-eyebrow", className)}>
      {children}
    </span>
  );
}

export function AdminSoftBadge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-caption font-semibold text-muted-foreground", className)}>
      {children}
    </span>
  );
}

export function AdminActionButton({ className, ...props }: ButtonProps) {
  return <Button className={cn("rounded-xl font-semibold", className)} {...props} />;
}
