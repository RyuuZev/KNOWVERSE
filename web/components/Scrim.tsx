"use client";

export function Scrim() {
  return (
    <div
      className="scrim"
      id="scrim"
      onClick={() => document.getElementById("app")?.classList.remove("nav-open")}
    />
  );
}
