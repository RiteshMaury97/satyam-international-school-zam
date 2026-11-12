import "server-only";

/** Firebase Web API keys are public project identifiers; prefer the explicit server variable. */
export function getFirebaseWebApiKey(): string | undefined {
  return (
    process.env.FIREBASE_WEB_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  );
}
