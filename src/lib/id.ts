/**
 * Web-only ID generator adapter. Never imported inside /src/core.
 */
export function createId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  const timestamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 12);
  return `tf_${timestamp}_${rand}`;
}
