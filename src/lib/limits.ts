/**
 * How much anyone can send us, so the free database never fills up.
 * The database has its own limits as a backstop: `cap_table` in supabase/schema.sql.
 */
export const MAX_TEXT = 150; // one answer in a form
export const MAX_PASSWORD = 128;
const MAX_FORM = 10_000; // a whole form

/** Text from a form: trimmed, and never longer than `max`. */
export const text = (v: unknown, max = MAX_TEXT) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** A form sent as JSON. Null when it isn't valid or is far bigger than any real form. */
export async function readForm(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length")) > MAX_FORM) return null;
  try {
    const body = await request.text();
    const form = body.length <= MAX_FORM ? JSON.parse(body) : null;
    return form && typeof form === "object" ? form : null;
  } catch {
    return null;
  }
}
