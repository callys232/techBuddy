import { ZodError } from "zod";
import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/client";
import { HAS_WHATSAPP } from "@/lib/site";
import type { Database } from "@/lib/supabase/types";

type Table = keyof Database["public"]["Tables"];

/** Saves a row; false if Supabase isn't configured or the write failed.
 *  Pass `upsert` to update an existing row on that conflict column instead. */
export async function storeRow<T extends Table>(
  table: T,
  row: Database["public"]["Tables"][T]["Insert"],
  upsert?: { onConflict: string },
): Promise<boolean> {
  try {
    const supabase = createServerClient();
    // The generic table type is too wide for supabase-js to narrow here.
    const q = supabase.from(table);
    const { error } = upsert ? await q.upsert(row as never, upsert) : await q.insert(row as never);
    return !error;
  } catch {
    return false;
  }
}

/** True only when Resend accepted the email. */
export function emailWasSent(result: unknown): boolean {
  if (!result || typeof result !== "object") return false;
  const r = result as { error?: unknown; status?: string; value?: { error?: unknown } | null };
  if (r.status === "fulfilled") return !!r.value && !r.value.error;
  if (r.status === "rejected") return false;
  return !r.error;
}

/** A visitor's message is only "sent" if it was saved or emailed somewhere a
 *  person will read it. Otherwise say so plainly, with another way to reach us. */
export function deliveryFailed(): NextResponse {
  return NextResponse.json(
    {
      ok: false,
      error: HAS_WHATSAPP
        ? "We couldn't send this right now. Please message us on WhatsApp, or try again in a few minutes."
        : "We couldn't send this right now. Please try again in a few minutes.",
    },
    { status: 503 },
  );
}

/** Form validation errors in plain words; never internal error text. */
export function badRequest(err: unknown): NextResponse {
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    // Our schemas write their own messages ("Name is required"); zod's
    // built-in ones ("Invalid option: expected one of …") are for developers.
    const builtIn = !issue || /^(invalid|expected)\b/i.test(issue.message) || /expected/i.test(issue.message);
    const field = issue?.path.length ? String(issue.path[issue.path.length - 1]).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase() : "";
    const error = !builtIn ? issue.message : field ? `Please check the ${field} field and try again.` : "Please check the form and try again.";
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }
  return NextResponse.json({ ok: false, error: "Please check the form and try again." }, { status: 400 });
}
