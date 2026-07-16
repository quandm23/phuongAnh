"use client";

import { useRef, type ChangeEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FileUploadButtonProps {
  id: string;
  accept?: string;
  disabled?: boolean;
  ariaLabel: string;
  title?: string;
  children: ReactNode;
  className?: string;
  inputClassName?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function FileUploadButton({
  id,
  accept,
  disabled,
  ariaLabel,
  title,
  children,
  className,
  inputClassName,
  onChange,
}: FileUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <>
      <Button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        title={title ?? ariaLabel}
        onClick={() => inputRef.current?.click()}
        className={cn("h-11 w-11 rounded-xl p-0", className)}
      >
        {children}
      </Button>
      <Input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={onChange}
        className={cn("sr-only", inputClassName)}
        tabIndex={-1}
      />
    </>
  );
}
