import { BACKEND_URL } from "./backend-url";
import type { BackendMode, LoggedCall } from "./fake-backend";

/** Change how the fake backend behaves. Also clears its call log. */
export const setBackend = (mode: BackendMode) => fetch(`${BACKEND_URL}/_mode?value=${mode}`);
export const backendCalls = async (): Promise<LoggedCall[]> => (await fetch(`${BACKEND_URL}/_calls`)).json();
