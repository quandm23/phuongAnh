"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const baseClassName = cn(
    "rounded-xl text-muted-foreground hover:bg-primary-soft hover:text-primary focus-visible:ring-ring/35",
    className,
  );

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={baseClassName}
        aria-label="Chuyển giao diện"
        title="Chuyển giao diện"
        disabled
      >
        <Sun className="h-5 w-5" aria-hidden="true" />
      </Button>
    );
  }

  const isDark = (theme === "system" ? resolvedTheme : theme) === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      className={baseClassName}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={isDark ? "Giao diện sáng" : "Giao diện tối"}
      aria-pressed={isDark}
    >
      {isDark ? (
        <Sun className="h-5 w-5 transition-transform duration-normal ease-premium" aria-hidden="true" />
      ) : (
        <Moon className="h-5 w-5 transition-transform duration-normal ease-premium" aria-hidden="true" />
      )}
    </Button>
  );
}
