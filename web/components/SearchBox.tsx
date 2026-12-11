"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Hit = { type: "book" | "quote"; id: string; title: string; sub: string };

export function SearchBox({ placeholder, aria }: { placeholder: string; aria: string }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!q.trim()) {
      setHits([]);
      return;
    }
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
        if (!res.ok) return;
        const data = (await res.json()) as { hits: Hit[] };
        setHits(data.hits ?? []);
        setOpen(true);
      } catch {
        // ignore network errors in the prototype search
      }
    }, 140);
    return () => clearTimeout(id);
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "")) {
        e.preventDefault();
        boxRef.current?.querySelector("input")?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="search" id="search-box" ref={boxRef}>
      <span className="search-ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
      </span>
      <input
        type="search"
        value={q}
        placeholder={placeholder}
        aria-label={aria}
        autoComplete="off"
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => hits.length && setOpen(true)}
      />
      <kbd>/</kbd>
      {open && hits.length > 0 ? (
        <div className="search-results">
          {hits.map((h, i) => (
            <button
              key={`${h.type}-${h.id}-${i}`}
              className="sr-item"
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(
                  h.type === "book" ? `/books/${h.id}` : `/quotes?q=${encodeURIComponent(h.title)}`
                );
              }}
            >
              <strong>{h.title}</strong>
              <span>{h.sub}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
