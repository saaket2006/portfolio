import "server-only";
import { socialLinks } from "@/data/socials";

export const githubProfileUrl = socialLinks.find(({ id }) => id === "github")!.url;
const githubLogin = new URL(githubProfileUrl).pathname.slice(1);

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

function attribute(tag: string, name: string) {
  return tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
}

function parseCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, tag, label] of html.matchAll(/(<tool-tip\b[^>]*>)\s*(No|[\d,]+) contributions? on [^<]+<\/tool-tip>/gi)) {
    const id = tag && attribute(tag, "for");
    if (id && label) counts.set(id, label.toLowerCase() === "no" ? 0 : Number(label.replaceAll(",", "")));
  }

  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]*"[^>]*>/gi)) {
    const date = attribute(tag, "data-date");
    const level = attribute(tag, "data-level");
    const id = attribute(tag, "id");
    const count = id ? counts.get(id) : undefined;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !level || !/^[0-4]$/.test(level) || count === undefined) continue;
    days.push({ date, level: Number(level), count });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  // A changed upstream response must render the unavailable state rather than a partial calendar.
  if (days.length < 365 || days.length > 372) return null;
  if (days.some((day, index) => index > 0 && Date.parse(day.date) - Date.parse(days[index - 1]!.date) !== 86_400_000)) return null;

  return { days, total: days.reduce((sum, day) => sum + day.count, 0) };
}

export async function getGithubCalendar() {
  try {
    const response = await fetch(`https://github.com/users/${githubLogin}/contributions`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
      headers: { "Accept-Language": "en-US" },
    });
    if (response.ok) return parseCalendar(await response.text());
  } catch {
    // The public GitHub profile link remains available during upstream failures.
  }
  return null;
}
