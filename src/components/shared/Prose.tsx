export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="container-x max-w-3xl space-y-5 py-14 text-[15px] leading-relaxed text-ink/85 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-lg [&_h2]:uppercase [&_h2]:text-ink [&_a]:underline">{children}</div>;
}
