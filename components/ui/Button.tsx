import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "onDark";
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const base =
  "relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[14px] px-7 py-3.5 text-sm font-semibold tracking-wide transition-[transform,box-shadow,background-color,color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3E6C]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]";

const variants = {
  primary: "vx-btn-premium text-white",
  secondary:
    "border border-[#F0F0F0] bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:border-[#FFD6E8] hover:bg-[#FFF3F8] hover:text-[#FF3E6C] hover:shadow-[0_12px_32px_rgba(255,62,108,0.12)]",
  ghost:
    "text-[#FF3E6C] hover:bg-[#FFF3F8]",
  onDark:
    "border border-white/35 bg-white/12 text-white shadow-md backdrop-blur-md hover:border-white/50 hover:bg-white/22",
};

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
