// Same-site relative paths only: blocks open redirects via ?next=https://evil.
export function safeNext(raw: string | null, fallback = "/dashboard") {
  if (!raw) return fallback;
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("//")) return fallback;
  // Reject backslash tricks browsers normalize to "//" ("/\evil.com").
  if (raw.startsWith("/\\")) return fallback;
  return raw;
}

if (process.env.KV_SELFCHECK) {
  const cases: Array<[string | null, string]> = [
    [null, "/dashboard"],
    ["/reset-password", "/reset-password"],
    ["https://example.com", "/dashboard"],
    ["//example.com", "/dashboard"],
    ["/\\example.com", "/dashboard"],
    ["javascript:alert(1)", "/dashboard"],
    ["/quotes?page=2", "/quotes?page=2"]
  ];
  for (const [input, expected] of cases) {
    const got = safeNext(input);
    if (got !== expected) throw new Error(`safeNext(${input}) = ${got}, expected ${expected}`);
  }
  console.log("safeNext: all", cases.length, "cases pass");
}
