import { NextResponse, type NextRequest } from "next/server";
import { isEmailSubscribed } from "@/lib/subscription";
import { getVerifiedEmail } from "@/lib/auth";
import { isUnlocked } from "@/lib/store";

export async function GET(req: NextRequest) {
  const email = await getVerifiedEmail(req);
  if (!email) return NextResponse.json({ error: "Sign in required" }, { status: 401 });

  const [active, templatesUnlocked] = await Promise.all([
    isEmailSubscribed(email),
    isUnlocked(email, "resume-premium-templates").catch(() => false),
  ]);
  return NextResponse.json({ active, templatesUnlocked });
}
