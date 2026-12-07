import Link from "next/link";
export function PageTitle({ title, children, sub }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="font-display text-xl uppercase">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <div className={`bg-white p-5 ${className}`}>{children}</div>; }
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-[11px] uppercase tracking-wider text-muted"><tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ children, className = "" }: { children?: React.ReactNode; className?: string }) => <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
export const Badge = ({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "bad" }) => (
  <span className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${{ neutral: "bg-warm text-ink", good: "bg-ink text-white", warn: "bg-[#F3E3B5] text-ink", bad: "bg-burgundy text-white" }[tone]}`}>{children}</span>
);
export const BtnLink = ({ href, children, dark }: { href: string; children: React.ReactNode; dark?: boolean }) => <Link href={href} className={`${dark ? "btn-dark" : "btn-outline"} h-10 px-4`}>{children}</Link>;
export function NoDb() { return <Card><p className="text-sm">MONGODB_URI is not configured.</p></Card>; }
