"use server";

import { redirect } from "next/navigation";
import { fermerSession, ouvrirSession } from "@/lib/acces";

export async function entrer(code: string): Promise<{ erreur?: string }> {
  return (await ouvrirSession(code)) ? {} : { erreur: "Ce code n'est pas bon. Vérifie-le et réessaie." };
}

export async function sortir() {
  await fermerSession();
  redirect("/connexion");
}
