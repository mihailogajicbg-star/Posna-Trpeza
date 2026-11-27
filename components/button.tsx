import type { ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function Button({ className, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={twMerge(clsx("button focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50", className))} {...props} />;
}
