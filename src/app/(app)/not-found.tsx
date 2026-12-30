import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 p-16 text-center">
      <h1 className="font-headline-sm text-headline-sm text-on-surface">Not found</h1>
      <p className="text-body-md text-on-surface-variant">This page or device does not exist.</p>
      <Link href="/devices" className="rounded-xl bg-primary px-4 py-2 font-label-md text-label-md text-on-primary hover:bg-primary-container">
        Go to devices
      </Link>
    </div>
  );
}
