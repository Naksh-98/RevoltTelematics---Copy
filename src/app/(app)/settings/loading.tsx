export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-4">
      <div className="ml-auto h-9 w-64 rounded-xl bg-surface-container" />
      <div className="h-96 rounded-2xl bg-surface-container" />
    </div>
  );
}
