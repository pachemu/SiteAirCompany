"use client";

import { useState } from "react";

import { trackGoal } from "@/shared/lib/analytics";

import { LeadRequestDialog } from "./lead-request-dialog";

export function LeadRequestButton({
  className,
  children,
  onClose,
  defaultModel,
  getDefaultModel,
  source,
}: {
  className: string;
  children: React.ReactNode;
  onClose?: () => void;
  defaultModel?: string;
  /** Если модель известна только в момент клика (нижняя панель). */
  getDefaultModel?: () => string | undefined;
  /** Откуда открыли окно: уходит параметром в цели Метрики. */
  source: string;
}) {
  const [open, setOpen] = useState<{ model?: string } | null>(null);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          trackGoal("open_lead_modal", { source });
          setOpen({ model: getDefaultModel?.() ?? defaultModel });
        }}
      >
        {children}
      </button>
      {open && (
        <LeadRequestDialog
          source={source}
          defaultModel={open.model}
          onClose={() => {
            setOpen(null);
            onClose?.();
          }}
        />
      )}
    </>
  );
}
