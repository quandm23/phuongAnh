"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminTableHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  meta?: ReactNode;
}

export function AdminTableHeader({ eyebrow, title, description, meta }: AdminTableHeaderProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{eyebrow}</p>
        <h3 className="mt-2 text-h3 font-bold tracking-title text-foreground">{title}</h3>
        {description ? (
          <p className="mt-2 max-w-3xl text-body-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {typeof meta === "string" || typeof meta === "number" ? (
        <div className="rounded-full border border-border bg-card px-3 py-1.5 text-caption font-semibold text-muted-foreground">
          {meta}
        </div>
      ) : meta ? (
        meta
      ) : null}
    </div>
  );
}

interface AdminTableToolbarProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function AdminTableToolbar({ icon, title, description, children, className }: AdminTableToolbarProps) {
  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-sm", className)}>
      <div className="flex items-start gap-3">
        {icon ? <div className="mt-0.5 text-primary">{icon}</div> : null}
        <div>
          <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">Bộ lọc</p>
          <h4 className="mt-2 text-body-lg font-bold tracking-title text-foreground">{title}</h4>
          {description ? <p className="mt-1 text-body-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {children ? <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">{children}</div> : null}
    </div>
  );
}

interface AdminTableFilterProps {
  label: string;
  children: ReactNode;
  className?: string;
}

export function AdminTableFilter({ label, children, className }: AdminTableFilterProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-body-sm font-semibold text-foreground">{label}</label>
      {children}
    </div>
  );
}

export function AdminTableList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("space-y-4", className)}>{children}</div>;
}

interface AdminTableRowProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function AdminTableRow({ children, selected, onClick, className, ariaLabel }: AdminTableRowProps) {
  const rowClassName = cn(
    "w-full rounded-3xl border p-5 text-left transition-all",
    selected
      ? "border-border bg-primary-soft/60 shadow-sm"
      : "border-border bg-card hover:border-primary/20 hover:bg-primary-soft/35",
    className,
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={ariaLabel} className={rowClassName}>
        {children}
      </button>
    );
  }

  return <div className={rowClassName}>{children}</div>;
}

interface AdminTableEmptyProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function AdminTableEmpty({ icon, title, description, action }: AdminTableEmptyProps) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        {icon ?? <Inbox className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h4 className="mt-4 text-h4 font-bold text-foreground">{title}</h4>
      {description ? <p className="mt-2 text-body-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AdminTableLoading({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4" aria-label="Đang tải dữ liệu">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="h-28 animate-pulse rounded-3xl border border-border bg-primary-soft/50" />
      ))}
    </div>
  );
}

interface AdminTablePaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function AdminTablePagination({ page, totalPages, onPageChange }: AdminTablePaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-body-sm font-semibold text-muted-foreground">
        Trang {page} / {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-2xl"
        >
          <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
          Trước
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-2xl"
        >
          Sau
          <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
