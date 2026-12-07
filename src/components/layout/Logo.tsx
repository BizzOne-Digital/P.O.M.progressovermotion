import Link from "next/link";
import clsx from "clsx";

export function Logo({ tone = "light", className, src }: { tone?: "light" | "dark"; className?: string; src?: string }) {
  const img = src && tone === "dark" ? src.replace("logo-white", "logo-black") : src;
  return (
    <Link href="/" aria-label="P.O.M. Progress Over Motion — home" className={clsx("inline-flex flex-col leading-none", tone === "light" ? "text-white" : "text-ink", className)}>
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="P.O.M." width={900} height={169} className="h-[22px] w-auto md:h-[28px]" />
      ) : (
        <span className="font-display text-[26px] md:text-[32px] tracking-[0.02em]">P.O.M.</span>
      )}
      <span className="mt-1.5 text-[7px] md:text-[8px] font-semibold uppercase tracking-[0.32em]">Progress Over Motion</span>
    </Link>
  );
}
