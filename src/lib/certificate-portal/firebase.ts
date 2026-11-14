import "server-only";
import {
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";

const serviceAccountSchema = z.object({
  project_id: z.string().min(1),
  client_email: z.string().email(),
  private_key: z.string().min(1),
});

export function hasCertificatePortalCredentials(): boolean {
  return Boolean(
    process.env.CERT_PORTAL_FIREBASE_SERVICE_ACCOUNT_BASE64 ||
    (process.env.CERT_PORTAL_FIREBASE_PROJECT_ID &&
      process.env.CERT_PORTAL_FIREBASE_CLIENT_EMAIL &&
      process.env.CERT_PORTAL_FIREBASE_PRIVATE_KEY),
  );
}

function getPortalApp() {
  const existing = getApps().find((app) => app.name === "certificate-portal");
  if (existing) return existing;

  const encoded = process.env.CERT_PORTAL_FIREBASE_SERVICE_ACCOUNT_BASE64;
  let credentials: z.infer<typeof serviceAccountSchema> | null = null;
  if (encoded) {
    try {
      const parsed: unknown = JSON.parse(
        Buffer.from(encoded, "base64").toString("utf8"),
      );
      const result = serviceAccountSchema.safeParse(parsed);
      if (result.success) {
        credentials = {
          ...result.data,
          private_key: result.data.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      return null;
    }
  } else {
    const result = serviceAccountSchema.safeParse({
      project_id: process.env.CERT_PORTAL_FIREBASE_PROJECT_ID,
      client_email: process.env.CERT_PORTAL_FIREBASE_CLIENT_EMAIL,
      private_key: process.env.CERT_PORTAL_FIREBASE_PRIVATE_KEY?.replace(
        /\\n/g,
        "\n",
      ),
    });
    if (result.success) credentials = result.data;
  }
  if (!credentials) return null;

  return initializeApp(
    {
      credential: cert({
        projectId: credentials.project_id,
        clientEmail: credentials.client_email,
        privateKey: credentials.private_key,
      } as ServiceAccount),
      projectId: credentials.project_id,
    },
    "certificate-portal",
  );
}

export function getCertificatePortalFirestore() {
  const app = getPortalApp();
  return app ? getFirestore(app) : null;
}
