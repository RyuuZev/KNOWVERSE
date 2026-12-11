const base = "https://knowverse-seven.vercel.app";

(async () => {
  for (const p of ["/", "/login", "/forgot-password", "/dashboard"]) {
    const r = await fetch(base + p, { redirect: "manual" });
    console.log(p, "->", r.status, r.headers.get("location") || "");
  }
  const html = await (await fetch(base + "/login")).text();
  const hasForm = html.includes('name="email"');
  const hasGoogle = html.includes("auth-google");
  const hasSignup = html.includes("mode=signup");
  console.log({ hasForm, hasGoogle, hasSignup });
})();
