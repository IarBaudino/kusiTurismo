import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let adminApp: App | null = null;
let adminInitFailed = false;
let adminAuthRejected = false;

function wrapPemBody(type: string, body: string): string {
  const wrapped = body.match(/.{1,64}/g)?.join("\n") ?? body;
  return `-----BEGIN ${type}-----\n${wrapped}\n-----END ${type}-----\n`;
}

function normalizePrivateKey(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let key = raw.trim().replace(/^\uFEFF/, "");
  key = key.replace(/^['"]+/, "").replace(/['"]+$/, "").trim();
  for (let i = 0; i < 4; i += 1) {
    key = key.replace(/\\n/g, "\n");
  }
  key = key.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  const pem = key.match(/-----BEGIN ([A-Z ]+)-----([\s\S]*?)-----END \1-----/);
  if (pem) {
    const body = pem[2]!.replace(/[^A-Za-z0-9+/=]/g, "");
    if (body.length >= 100) {
      return wrapPemBody(pem[1]!, body);
    }
  }

  return key || undefined;
}

function getAdminApp(): App | null {
  if (adminApp) return adminApp;
  if (adminInitFailed) return null;
  if (getApps().length > 0) {
    adminApp = getApps()[0]!;
    return adminApp;
  }

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  try {
    adminApp = initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
    return adminApp;
  } catch (error) {
    adminInitFailed = true;
    console.error("[firebase-admin] credenciales inválidas");
    console.error(error);
    return null;
  }
}

export function getAdminFirestore(): Firestore | null {
  if (adminAuthRejected) return null;
  const app = getAdminApp();
  return app ? getFirestore(app) : null;
}

export function noteFirebaseAdminQueryError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  if (/UNAUTHENTICATED|invalid authentication|invalid_grant/i.test(message)) {
    adminAuthRejected = true;
    console.error("[firebase-admin] credenciales rechazadas; se usa fallback");
    return;
  }
  console.error("[firebase-admin]", error);
}

export async function readAdminFirestore<T>(
  fallback: T,
  fn: (db: Firestore) => Promise<T>
): Promise<T> {
  if (adminAuthRejected || !isFirebaseAdminConfigured()) return fallback;
  const db = getAdminFirestore();
  if (!db) return fallback;
  try {
    return await fn(db);
  } catch (error) {
    noteFirebaseAdminQueryError(error);
    return fallback;
  }
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  return app ? getAuth(app) : null;
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()
  );
}
