import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAdminUiPreview } from "@/lib/auth/admin-preview";

type AuthResult = { ok: true } | { ok: false; status: number; error: string };

/**
 * Protege rutas admin.
 * - En `next dev` sin Firebase: vista previa local.
 * - En cualquier otro entorno: sesión next-auth con rol admin.
 */
export async function requireAdminApi(_request: Request): Promise<AuthResult> {
  if (isAdminUiPreview()) {
    return { ok: true };
  }

  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = role === "admin" || (session as { isAdmin?: boolean } | null)?.isAdmin;

  if (session?.user && isAdmin) {
    return { ok: true };
  }

  return { ok: false, status: 401, error: "No autorizado. Se requiere rol admin." };
}
