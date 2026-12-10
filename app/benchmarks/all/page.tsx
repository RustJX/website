import { benchmarks, formatDay, formatTime, type BenchmarkEntry } from "../catalog";

function byDay(entries: BenchmarkEntry[]) {
  const days: { date: string; entries: BenchmarkEntry[] }[] = [];
  for (const entry of entries) {
    const date = entry.published.slice(0, 10);
    const last = days[days.length - 1];
    if (last?.date === date) last.entries.push(entry);
    else days.push({ date, entries: [entry] });
  }
  return days;
}

export default function AllBenchmarks() {
  return <article className="container changelog benchmark-index">
    <h1>Benchmarks</h1>
    <p className="changelog-intro">Every RustJX benchmark, newest first.</p>
    <ol className="release-timeline">
      {byDay(benchmarks).map(day => <li key={day.date}>
        <section className="change-day" aria-labelledby={`day-${day.date}`}>
          <header>
            <h2 id={`day-${day.date}`}>{formatDay(day.date)}</h2>
            <time dateTime={day.date}>{day.date.slice(0, 4)}</time>
          </header>
          <ul className="benchmark-index-list">
            {day.entries.map(entry => <li key={entry.href}>
              <a data-rustjx-link href={entry.href}>
                <time dateTime={entry.published}>{formatTime(entry.published)}</time>
                <span>{entry.title}</span>
              </a>
            </li>)}
          </ul>
        </section>
      </li>)}
    </ol>
  </article>;
}
