import { CONTRATS, db, POSTES, type Candidat } from "@/lib/db";

const CV_MAX = 10 * 1024 * 1024;

type Fiche = Pick<Candidat, "prenom" | "nom" | "telephone" | "email" | "poste" | "contrat" | "notes_rh"> & { cv_path?: string };

/** Checks the RH form and stores the CV. Without a new file, cv_path is absent and the old one stays. */
export async function lireFiche(form: FormData): Promise<{ fiche: Fiche } | { erreur: string }> {
  const txt = (k: string) => String(form.get(k) ?? "").trim();
  const poste = txt("poste");
  const contrat = txt("contrat");
  const email = txt("email");
  if (!txt("prenom") || !txt("nom")) return { erreur: "Indique le prénom et le nom." };
  if (!Object.hasOwn(POSTES, poste) || !Object.hasOwn(CONTRATS, contrat)) return { erreur: "Choisis le poste et le contrat." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { erreur: "Indique un email valide." };
  const fiche: Fiche = {
    prenom: txt("prenom"),
    nom: txt("nom"),
    telephone: txt("telephone") || null,
    email: email || null,
    poste: poste as Candidat["poste"],
    contrat: contrat as Candidat["contrat"],
    notes_rh: txt("notes_rh") || null,
  };

  const cv = form.get("cv");
  if (cv instanceof File && cv.size > 0) {
    if (cv.size > CV_MAX) return { erreur: "Ce CV est trop lourd (10 Mo maximum)." };
    const ext = cv.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf";
    fiche.cv_path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await db().storage.from("cv").upload(fiche.cv_path, cv, { contentType: cv.type || undefined });
    if (error) {
      console.error(error);
      return { erreur: "Le CV n'est pas parti. Réessaie." };
    }
  }
  return { fiche };
}
