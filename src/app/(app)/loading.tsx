export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-7xl animate-pulse space-y-6 p-4 sm:p-6 md:p-8">
      <div className="h-10 w-72 rounded-xl bg-surface-container" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-surface-container" />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-surface-container" />
    </div>
  );
}
