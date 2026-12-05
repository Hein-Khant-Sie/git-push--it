import { motion } from "framer-motion";
import { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export default function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
  disabled = false,
}: ButtonProps) {
  const baseStyles =
    "px-6 py-3 rounded-lg font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed";
  const variantStyles =
    variant === "primary"
      ? "bg-[#f8f6f1] hover:bg-lime-50 text-[#28633c] font-semibold shadow-lg shadow-black/30"
      : "bg-white/10 hover:bg-white/20 text-white border border-white/20";

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      type={type}
      disabled={disabled}
      style={{ willChange: "transform" }}
      className={`transform-gpu ${baseStyles} ${variantStyles} ${className}`}
    >
      {children}
    </motion.button>
  );
}
