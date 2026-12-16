import { shortDay } from "./format";

/** One number per day as columns. Every column also carries its value as text. */
export function Bars({ title, data }: { title: string; data: { day: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <figure className="rounded-2xl border bg-card p-4 shadow-sm">
      <figcaption className="flex items-baseline justify-between gap-2">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">
          {total} in {data.length} days
        </span>
      </figcaption>
      <ol className="mt-4 flex h-32 items-end gap-0.5">
        {data.map((d) => (
          <li key={d.day} title={`${shortDay(d.day)}: ${d.value}`} className="flex h-full flex-1 flex-col justify-end text-center">
            <span aria-hidden className="text-[0.65rem] text-muted-foreground tabular-nums">
              {d.value || ""}
            </span>
            <span
              aria-hidden
              className="mx-auto w-full max-w-6 rounded-t bg-primary"
              style={{ height: `${(d.value / max) * 80}%`, minHeight: d.value ? 3 : 1 }}
            />
            <span className="sr-only">
              {shortDay(d.day)}: {d.value}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{shortDay(data[0].day)}</span>
        <span>{shortDay(data[data.length - 1].day)}</span>
      </p>
    </figure>
  );
}
