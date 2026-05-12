/**
 * Turn JSON `{ error }` from our API routes into safe user-visible copy.
 * Never forwards stack traces or internal DB messages.
 */
export function messageFromApiJson(status: number, data: { error?: unknown }): string | null {
  if (status === 429) {
    const err = data?.error;
    if (typeof err === "string") return err;
    return "Too many requests. Please wait a few minutes and try again.";
  }
  return null;
}
