import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-strong disabled:bg-line disabled:text-muted",
  secondary: "border border-line bg-surface hover:border-accent hover:text-accent disabled:text-muted disabled:hover:border-line",
  onBand: "border border-white/45 bg-white/15 text-white hover:bg-white/25 focus-visible:outline-white! disabled:opacity-60",
  bandPrimary: "bg-white text-accent-strong hover:bg-aqua-soft focus-visible:outline-white! disabled:opacity-80",
  quiet: "text-muted hover:bg-accent-soft hover:text-accent",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

export default function Button({ variant = "secondary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
