/** A failed API call. `status` 0 means the backend could not be reached or timed out. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** True when `message` was written by the backend for the user (4xx responses). */
    readonly fromBackend = false,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** Text that is safe to show in the UI. */
  get userMessage() {
    if (this.status === 0) return "Cannot reach the server. Try again.";
    if (this.status === 401) return "Your session has ended. Sign in again.";
    if (this.status === 403) return "You do not have permission to do this.";
    if (this.fromBackend) return this.message;
    if (this.status === 404) return "Not found. It may have been removed.";
    return "The server could not complete this request. Try again.";
  }
}
