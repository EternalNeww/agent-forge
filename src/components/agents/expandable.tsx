"use client";

import { useState } from "react";

export function Expandable({
  text,
  className = "text-sm leading-6 text-[var(--ink-secondary)]",
  lines = 2,
}: {
  text: string;
  className?: string;
  lines?: 1 | 2 | 3 | 4;
}) {
  const [open, setOpen] = useState(false);
  const long = text.trim().length > (lines === 1 ? 72 : lines * 68);
  const clamp = lines === 1 ? "line-clamp-1" : lines === 3 ? "line-clamp-3" : lines === 4 ? "line-clamp-4" : "line-clamp-2";

  return (
    <div>
      <p className={open || !long ? className : `${clamp} ${className}`}>{text}</p>
      {long ? (
        <button type="button" className="mt-1 text-sm text-ink underline underline-offset-4" onClick={() => setOpen((value) => !value)}>
          {open ? "voir moins" : "voir plus"}
        </button>
      ) : null}
    </div>
  );
}
