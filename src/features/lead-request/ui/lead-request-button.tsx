"use client";

import { useState } from "react";

import { LeadRequestDialog } from "./lead-request-dialog";

export function LeadRequestButton({
  className,
  children,
  onClose,
  defaultModel,
}: {
  className: string;
  children: React.ReactNode;
  onClose?: () => void;
  defaultModel?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <LeadRequestDialog
          defaultModel={defaultModel}
          onClose={() => {
            setOpen(false);
            onClose?.();
          }}
        />
      )}
    </>
  );
}
