"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#2A2F39] px-5 py-3.5 text-xs text-[#9B9EA8] sm:flex-row">
      <span>
        Showing <strong className="text-[#ECE8E0]">{start}</strong>–
        <strong className="text-[#ECE8E0]">{end}</strong> of{" "}
        <strong className="text-[#ECE8E0]">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#ECE8E0] transition-colors hover:border-[#CDB08A]/50 disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="px-2.5 text-xs font-medium text-[#ECE8E0]">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2F39] bg-[#1D2129] text-[#ECE8E0] transition-colors hover:border-[#CDB08A]/50 disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
