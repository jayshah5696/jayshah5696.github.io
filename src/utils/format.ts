export const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export const monthYear = (date: Date) =>
  date.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Drops the script from "Sangam (संगम)", for places that already show it. */
export const plainTitle = (p: { title: string; script?: string }) =>
  p.script ? p.title.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim() : p.title;
