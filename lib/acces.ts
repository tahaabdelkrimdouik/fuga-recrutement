import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { vars } from "@/lib/db";
import { DUREE, lireSession, roleDuCode, signerSession, type Role } from "@/lib/session";

const COOKIE = "acces";
const codes = () => ({ rh: vars.CODE_RH, resto: vars.CODE_RESTAURANT });

export const roleActuel = async () => lireSession((await cookies()).get(COOKIE)?.value, codes(), vars.SUPABASE_SECRET_KEY);

/** First line of every page that shows a candidate. */
export async function exigerRole(attendu?: Role): Promise<Role> {
  const role = await roleActuel();
  if (!role) redirect("/connexion");
  if (attendu && role !== attendu) redirect("/");
  return role;
}

export async function ouvrirSession(code: string): Promise<boolean> {
  const role = roleDuCode(code, codes());
  if (!role) return false;
  const valeur = await signerSession(role, codes(), vars.SUPABASE_SECRET_KEY);
  (await cookies()).set(COOKIE, valeur, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: DUREE });
  return true;
}

export const fermerSession = async () => (await cookies()).delete(COOKIE);
