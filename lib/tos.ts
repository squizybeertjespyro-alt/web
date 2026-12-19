import type { NextRequest } from "next/server";

/**
 * Bump this whenever you change the Terms of Service (app/tos/page.tsx), e.g. "2027-03".
 * It is saved with every order, so you can prove which version a customer agreed to.
 */
export const TOS_VERSION = "2026-12";

/** The customer's IP address as seen by Vercel (used as proof of acceptance). */
export function getClientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip");
}