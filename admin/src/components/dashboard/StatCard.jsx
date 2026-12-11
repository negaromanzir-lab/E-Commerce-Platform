"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";

const TONE_CLASSES = {
  accent: "border-[#CDB08A]/25 bg-[#CDB08A]/10 text-[#CDB08A]",
  success: "border-[#5FB38A]/25 bg-[#5FB38A]/10 text-[#5FB38A]",
  info: "border-[#6E9BD8]/25 bg-[#6E9BD8]/10 text-[#6E9BD8]",
  warning: "border-[#D9A24B]/25 bg-[#D9A24B]/10 text-[#D9A24B]",
};

export default function StatCard({
  title,
  value,
  sublabel,
  deltaPercent = null,
  icon: Icon,
  tone = "accent",
}) {
  const reduceMotion = useReducedMotion();
  const hasDelta =
    typeof deltaPercent === "number" && Number.isFinite(deltaPercent);
  const isPositive = hasDelta && deltaPercent >= 0;

  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -2 }}
      transition={{ duration: 0.16 }}
      className="rounded-xl border border-[#2A2F39] bg-[#15181E] p-5 transition-colors hover:border-[#CDB08A]/35"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-[#9B9EA8]">
          {title}
        </span>
        {Icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
              TONE_CLASSES[tone] || TONE_CLASSES.accent
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight text-[#ECE8E0]">
        {value}
      </p>

      <div className="mt-2.5 flex items-center gap-2 text-xs">
        {hasDelta ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
              isPositive
                ? "bg-[#5FB38A]/15 text-[#5FB38A]"
                : "bg-[#E0626B]/15 text-[#E0626B]"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {isPositive ? "+" : ""}
            {deltaPercent.toFixed(1)}%
          </span>
        ) : null}
        {sublabel && <span className="truncate text-[#9B9EA8]">{sublabel}</span>}
      </div>
    </motion.div>
  );
}
