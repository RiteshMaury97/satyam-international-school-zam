import type { ButtonHTMLAttributes, ReactNode } from "react";

type BaseProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "custom";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  className?: string;
};
type ButtonProps = BaseProps &
  (
    | { iconOnly: true; "aria-label": string; children: ReactNode }
    | { iconOnly?: false; "aria-label"?: string; children: ReactNode }
  );

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-outline",
  ghost: "btn-ghost",
  custom: "",
} as const;
const sizes = { sm: "", md: "", lg: "" } as const;

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  iconOnly,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      data-icon-only={iconOnly || undefined}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${variant === "custom" ? "" : "btn"} ${variants[variant]} ${sizes[size]} ${className}`.trim()}
    >
      {children}
    </button>
  );
}
