export default function Loading() {
  return (
    <div className="container-x py-16" aria-busy="true" aria-label="Loading products">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i}><div className="aspect-[4/5] animate-pulse bg-warm" /><div className="mt-3 h-3 w-2/3 animate-pulse bg-warm" /><div className="mt-2 h-3 w-1/4 animate-pulse bg-warm" /></div>)}
      </div>
    </div>
  );
}
