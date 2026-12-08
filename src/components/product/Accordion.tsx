export function Accordion({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it) => (
        <details key={it.title} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-[12px] font-bold uppercase tracking-[0.18em]">
            {it.title}<span aria-hidden className="text-lg transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="pb-5 text-[16px] leading-relaxed text-ink/80">{it.body}</div>
        </details>
      ))}
    </div>
  );
}
