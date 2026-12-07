"use client";

import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const cn = (...values: Parameters<typeof clsx>) => twMerge(clsx(...values));

const buttonStyles = cva("button", {
  variants: {
    variant: { primary: "button-primary", secondary: "button-secondary", ghost: "button-ghost" },
    size: { default: "button-default", small: "button-small", icon: "button-icon" },
  },
  defaultVariants: { variant: "secondary", size: "default" },
});

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles> & { children: ReactNode };

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}

export function Avatar({ initials, color, name, className = "" }: { initials: string; color: string; name: string; className?: string }) {
  return <span aria-label={name} title={name} className={cn("avatar", `avatar-${color}`, className)}>{initials}</span>;
}