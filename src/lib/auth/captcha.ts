import "server-only";
import { isIP } from "node:net";

export async function verifyAdminCaptcha(
  token: unknown,
  ip: string,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || typeof token !== "string" || !token.trim()) return false;
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret,
          response: token.trim(),
          ...(isIP(ip) ? { remoteip: ip } : {}),
        }),
        cache: "no-store",
      },
    );
    if (!response.ok) {
      console.warn(
        "Turnstile site verification returned HTTP",
        response.status,
      );
      return false;
    }
    const result = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
    };
    if (result.success !== true)
      console.warn("Turnstile rejected an auth challenge", {
        codes: result["error-codes"] ?? [],
      });
    return result.success === true;
  } catch (error) {
    console.warn("Turnstile site verification failed", {
      errorName: error instanceof Error ? error.name : "unknown",
    });
    return false;
  }
}
