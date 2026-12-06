import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] active:opacity-90 min-h-touch px-4 text-base",
  {
    variants: {
      variant: {
        default: "bg-brand text-white hover:bg-brand-deep",
        outline: "border border-line bg-white text-ink hover:bg-page",
        secondary: "bg-brand-soft text-brand-deep hover:bg-brand-soft/70",
        ghost: "text-ink hover:bg-page",
      },
      size: {
        default: "min-h-touch",
        lg: "min-h-12 px-6 text-lg",
        sm: "min-h-touch px-3",
      },
      full: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: { variant: "default", size: "default", full: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, full, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, full, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
