import entries from "./catalog.json";

export type BenchmarkEntry = { href: string; title: string; published: string };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];

// Newest first. `published` is the UTC time the benchmark was published.
export const benchmarks: BenchmarkEntry[] = [...entries]
  .sort((a, b) => b.published.localeCompare(a.published));

// Formatted by hand so server rendering does not depend on Intl support.
export function formatDate(iso: string, short = false) {
  const month = MONTHS[Number(iso.slice(5, 7)) - 1];
  return `${short ? month.slice(0, 3) : month} ${Number(iso.slice(8, 10))}, ${iso.slice(0, 4)}`;
}

export function formatDay(iso: string) {
  return `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
}

export function formatTime(iso: string) {
  return `${iso.slice(11, 16)} UTC`;
}
