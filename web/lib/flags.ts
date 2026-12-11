// Deployment flags. Anything NEXT_PUBLIC_ is readable in the browser, so these
// must never gate security - only whether a UI affordance is shown at all.
export const allowSignup = process.env.NEXT_PUBLIC_ALLOW_SIGNUP === "1";
export const googleAuthEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE === "1";
