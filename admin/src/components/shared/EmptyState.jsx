"use client";

import { AlertCircle, Inbox, RefreshCw } from "lucide-react";

export function EmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description = "",
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2A2F39] bg-[#15181E]/60 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#2A2F39] bg-[#1D2129] text-[#CDB08A]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#ECE8E0]">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-[#9B9EA8]">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Could not load data",
  message = "Something went wrong while contacting the server.",
  onRetry,
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-[#E0626B]/30 bg-[#15181E] px-6 py-12 text-center"
      role="alert"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E0626B]/30 bg-[#E0626B]/10 text-[#E0626B]">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#ECE8E0]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#9B9EA8]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#2A2F39] bg-[#1D2129] px-4 py-2 text-sm font-medium text-[#ECE8E0] transition-colors hover:border-[#CDB08A]"
        >
          <RefreshCw className="h-4 w-4 text-[#CDB08A]" />
          Try Again
        </button>
      )}
    </div>
  );
}
