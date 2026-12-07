import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-deep px-6 text-center text-ivory">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-display text-3xl md:text-5xl uppercase">Page not found</h1>
        <p className="mt-4 text-ivory/70">Progress over motion — let&apos;s get you back on track.</p>
        <Link href="/" className="btn-light mt-8">Back to Home</Link>
      </div>
    </main>
  );
}
