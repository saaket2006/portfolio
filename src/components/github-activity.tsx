import { ArrowUpRight, GitFork } from "lucide-react";
import { getGithubCalendar, githubProfileUrl } from "@/lib/github-calendar";

const monthFormatter = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const dayFormatter = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const numberFormatter = new Intl.NumberFormat("en");
const weekdayLabels = ["", "Mon", "", "Wed", "", "Fri", ""];

export function GithubActivityFallback() {
  return <p className="github-calendar github-calendar--status" role="status">Loading GitHub contributions…</p>;
}

export async function GithubActivity() {
  const calendar = await getGithubCalendar();
  const firstDay = calendar ? new Date(calendar.days[0]!.date) : null;
  const lastDay = calendar ? new Date(calendar.days.at(-1)!.date) : null;
  const leadingDays = firstDay?.getUTCDay() ?? 0;

  return (
    <section className="github-calendar" aria-labelledby="github-calendar-heading">
      <header className="github-calendar__header">
        <div>
          <h3 id="github-calendar-heading"><GitFork size={20} aria-hidden="true" /> Contribution history</h3>
          {calendar && firstDay && lastDay && <p><strong>{numberFormatter.format(calendar.total)}</strong> contributions · {dayFormatter.format(firstDay)} – {dayFormatter.format(lastDay)}</p>}
        </div>
        <a className="signal-button" href={githubProfileUrl}>View on GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>
      </header>
      {calendar ? (
        <>
          <div className="github-calendar__scroll" tabIndex={0} role="region" aria-label="Daily contributions, scroll horizontally to see all weeks">
            <div className="github-calendar__grid" role="group" aria-label="Contribution heatmap">
              {weekdayLabels.map((label, index) => label && <span className="github-calendar__weekday" aria-hidden="true" key={label} style={{ gridRow: index + 2 }}>{label}</span>)}
              {calendar.days.map(({ date, count, level }, index) => {
                const timestamp = new Date(date);
                const row = (index + leadingDays) % 7 + 2;
                const column = Math.floor((index + leadingDays) / 7) + 2;
                const label = `${dayFormatter.format(timestamp)}: ${count} ${count === 1 ? "contribution" : "contributions"}`;
                const monthStart = timestamp.getUTCDate() === 1 || (index === 0 && timestamp.getUTCDate() <= 16);
                return (
                  <div key={date} className="github-calendar__day" data-level={level} role="img" aria-label={label} title={label} style={{ gridRow: row, gridColumn: column }}>
                    {monthStart && <span className="github-calendar__month" aria-hidden="true" style={{ top: `calc(-${row - 1} * (var(--day-size) + var(--day-gap)))` }}>{monthFormatter.format(timestamp)}</span>}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="github-calendar__legend" aria-label="Contribution intensity from less to more">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => <span key={level} className="github-calendar__day" data-level={level} aria-hidden="true" />)}
            <span>More</span>
          </div>
        </>
      ) : <p className="github-calendar__status">The contribution calendar is temporarily unavailable.</p>}
    </section>
  );
}
