"use client";

export function MenuButton({ label }: { label: string }) {
  return (
    <button
      className="icon-btn menu-btn"
      id="menu-btn"
      aria-label={label}
      type="button"
      onClick={() => document.getElementById("app")?.classList.toggle("nav-open")}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M3 6h18M3 12h18M3 18h18" />
      </svg>
    </button>
  );
}
