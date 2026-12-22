export default function StoreLoading() {
  return (
    <div role="status" className="mx-auto max-w-7xl px-6 py-12 text-[#1b3b2c]">
      <p className="font-medium">Loading…</p>
      <div aria-hidden className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4 motion-safe:animate-pulse">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="aspect-square rounded-xl bg-[#f3eee3]" />
        ))}
      </div>
    </div>
  );
}
