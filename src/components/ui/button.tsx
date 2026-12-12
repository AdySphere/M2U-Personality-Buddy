import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import * as React from "react";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap select-none",
  {
    variants: {
      variant: {
        primary: "bg-navy-900 text-white hover:bg-navy-800 shadow-soft hover:shadow-lift",
        teal: "bg-teal-700 text-white hover:bg-teal-600 shadow-soft",
        maroon: "bg-maroon-800 text-white hover:bg-maroon-700 shadow-soft",
        outline: "border border-line bg-white text-navy-900 hover:border-navy-900/40 hover:bg-mist",
        ghost: "text-navy-900 hover:bg-mist",
        light: "bg-white text-navy-900 hover:bg-mist shadow-soft",
        onDark: "border border-white/25 text-white hover:bg-white/10",
        danger: "bg-white border border-maroon-700/40 text-maroon-800 hover:bg-maroon-50",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-[0.95rem]",
        lg: "h-13 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { ref?: React.Ref<HTMLButtonElement> };

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
