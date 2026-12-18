"use server";

import { roleActuel } from "@/lib/acces";
import { db } from "@/lib/db";
import { lireFiche } from "@/lib/fiche";

export async function creer(form: FormData): Promise<{ erreur?: string; id?: string }> {
  if ((await roleActuel()) !== "rh") return { erreur: "Connecte-toi avec l'accès RH." };
  const lu = await lireFiche(form);
  if ("erreur" in lu) return lu;
  const { data, error } = await db().from("candidats").insert(lu.fiche).select("id").single();
  if (error) {
    console.error(error);
    return { erreur: "La fiche n'est pas créée. Réessaie." };
  }
  return { id: data.id };
}
