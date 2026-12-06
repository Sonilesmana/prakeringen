"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "success" | "warning" | "destructive";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants = {
      default: "border border-line bg-surface text-ink",
      secondary: "border border-line bg-canvas text-ink",
      success:
        "border border-success/20 bg-success/50 text-success/800",
      warning:
        "border border-warning/20 bg-warning/50 text-warning/800",
      destructive:
        "border border-destructive/20 bg-destructive/50 text-destructive/800",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
