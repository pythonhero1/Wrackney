// On Vercel the live address is filled in automatically. Set NEXT_PUBLIC_SITE_URL to use another one.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000");
