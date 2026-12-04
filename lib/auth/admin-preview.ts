import type { UserRole } from "@/types";

function hasFirebaseAdminEnv(): boolean {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID?.trim() &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()
  );
}

/**
 * Preview del panel sin Firebase: solo `next dev`.
 * En producción las APIs y /admin nunca se abren sin autenticar.
 */
export function isAdminUiPreview(): boolean {
  return process.env.NODE_ENV === "development" && !hasFirebaseAdminEnv();
}

export const PREVIEW_ADMIN_USER = {
  id: "preview-admin",
  email: "Vista previa (sin Firebase)",
  name: "Vista previa",
  role: "admin" as UserRole,
};
