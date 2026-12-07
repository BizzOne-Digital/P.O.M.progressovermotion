/** Safe "rich text": plain text only. Blank lines → paragraphs; "## " → headings. No HTML is ever injected. */
export function PlainText({ body }: { body: string }) {
  return <>{body.split(/\n{2,}/).map((b, i) => b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{b}</p>)}</>;
}
