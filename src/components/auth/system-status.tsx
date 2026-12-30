import { unstable_rethrow } from "next/navigation";
import { checkHealth } from "@/lib/api/services/auth";

async function isUp() {
  try {
    await checkHealth();
    return true;
  } catch (e) {
    unstable_rethrow(e);
    return false;
  }
}

export async function SystemStatus() {
  const up = await isUp();
  return (
    <div
      className={`hidden items-center gap-2 rounded-full border px-2.5 py-1 text-label-sm sm:inline-flex ${
        up ? "border-emerald-300 bg-secondary-container/40 text-on-secondary-container" : "border-error/30 bg-error-container text-on-error-container"
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${up ? "bg-secondary" : "bg-error"}`} />
      System Status: {up ? "Operational" : "Unavailable"}
    </div>
  );
}
