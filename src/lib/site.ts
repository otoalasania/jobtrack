// The public address of the site, for links that leave the app (social cards, sitemap).
// Vercel sets VERCEL_PROJECT_PRODUCTION_URL on every deploy; locally we fall back to localhost.
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const siteName = "JobTrack";
export const siteDescription =
  "A free job application tracker. Import your spreadsheet, track every application in a table or on a board, and never miss a follow-up.";

export const githubUrl = "https://github.com/otoalasania/jobtrack";
