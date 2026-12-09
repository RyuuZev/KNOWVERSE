const PALETTE: Array<[string, string, string]> = [
  ["#3b2f63", "#12101b", "#b9a6ff"],
  ["#1f3b52", "#0c1218", "#86b8d8"],
  ["#2c4636", "#0e1412", "#9ccfae"],
  ["#5a3a2a", "#161009", "#e0b48a"],
  ["#4a2436", "#150b10", "#e6a3bc"],
  ["#40423a", "#101110", "#c9c9a6"]
];

function paletteFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 100000;
  return PALETTE[h % PALETTE.length];
}

export function BookCover({
  id,
  title,
  author,
  genre,
  className
}: {
  id: string;
  title: string;
  author: string;
  genre?: string | null;
  className?: string;
}) {
  const [a, b, accent] = paletteFor(id);
  return (
    <div className={className ?? "book-cover"}>
      <div className="cover-tint" style={{ background: `linear-gradient(155deg, ${a} 0%, ${b} 78%)` }} />
      <div className="cover-inner">
        <span className="cover-genre" style={{ color: accent }}>
          {genre || "Library"}
        </span>
        <span className="cover-title">{title}</span>
        <span className="cover-author">{author}</span>
      </div>
    </div>
  );
}
