import { ReactNode } from "react";
import Link from "next/link";
import CenteredContainer from "@/components/CenteredContainer";

type MaxWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "4xl" | "6xl";

export default function PageShell({
  children,
  maxWidth = "6xl",
  centered = false,
  className = "",
}: {
  children: ReactNode;
  maxWidth?: MaxWidth;
  centered?: boolean;
  className?: string;
}) {
  return (
    <main
      className={[
        "min-h-screen relative z-10",
        centered ? "flex items-center justify-center p-4" : "p-4 md:p-8",
        className,
      ].join(" ")}
    >
      <CenteredContainer maxWidth={maxWidth}>
        <header className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-4">
            {/* Stacked CUNY wordmark, drawn in text */}
            <div
              aria-hidden="true"
              className="flex h-14 w-14 flex-col items-center justify-center rounded-xl bg-[#2f6b44] border border-white/25 shadow-lg shadow-black/40 font-black text-white leading-[0.85] tracking-tighter"
            >
              <span className="text-xl">CU</span>
              <span className="text-xl">NY</span>
            </div>
            <div className="leading-tight border-l border-white/30 pl-4">
              <p className="text-base sm:text-lg font-bold uppercase tracking-wide text-white">
                CUNY Major Quiz
              </p>
              <p className="text-[11px] sm:text-xs text-emerald-100/70">
                Adaptive Bayesian recommender for CUNY majors
              </p>
            </div>
          </Link>
        </header>
        {children}
      </CenteredContainer>
    </main>
  );
}
