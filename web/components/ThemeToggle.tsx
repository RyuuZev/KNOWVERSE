"use client";

import { useState, useTransition } from "react";

export function ThemeToggle({
  initial,
  label,
  variant = "side"
}: {
  initial: "dark" | "light";
  label: string;
  variant?: "side" | "inline" | "icon";
}) {
  const [theme, setTheme] = useState(initial);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    document.cookie = `kv_theme=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => {});
  }

  if (variant === "icon") {
    return (
      <button
        className="icon-btn"
        type="button"
        onClick={toggle}
        aria-pressed={theme === "dark"}
        aria-label={label}
        disabled={pending}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {theme === "dark" ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
          )}
        </svg>
      </button>
    );
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        className="link-quiet"
        onClick={toggle}
        aria-pressed={theme === "dark"}
        disabled={pending}
      >
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="side-link theme-toggle"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      disabled={pending}
    >
      <span className="ico" aria-hidden="true">
        {theme === "dark" ? "☀" : "☾"}
      </span>
      <span>{label}</span>
    </button>
  );
}
