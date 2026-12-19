import "server-only";

// Release approval lives here; explicit runtime false remains an emergency off switch.
const released = true;

export function beginnerRetakeEnabled(env = process.env) {
  return released &&
    String(env.APPLY_BEGINNER_RETAKE_ENABLED ?? "").trim().toLowerCase() !== "false" &&
    Boolean(String(env.APPLY_READ_KEY ?? "").trim() && String(env.APPLY_WEBAPP_URL ?? "").trim());
}
