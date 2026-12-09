"use client";

import type { ReactNode } from "react";

export function ConfirmButton({
  message,
  className,
  children,
  title
}: {
  message: string;
  className?: string;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      title={title}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
