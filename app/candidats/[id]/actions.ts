"use server";

import { revalidatePath } from "next/cache";
import { parisMaintenant, parisVersUtc } from "@/lib/dates";
import { CONTRATS, db, POSTES, vars, type Candidat, type Etape } from "@/lib/db";
import { lireDebrief } from "@/lib/debrief";
import { rediger, relire, transcrire } from "@/lib/rapport";
import { annulerSlack, dateRappel, envoyerSlack, texteRappel } from "@/lib/slack";

// Errors are returned, not thrown: production hides the message of a thrown error.
type Resultat = { erreur?: string };

async function lire(id: string, etape: Etape = "entretien") {
  const { data } = await db().from("candidats").select("*").eq("id", id).eq("etape", etape).maybeSingle();
  return data as Candidat | null;
}

/** Only while the candidate is still at that step: a validated report is never overwritten. */
async function ecrire(id: string, champs: Partial<Candidat>, etape: Etape = "entretien"): Promise<Resultat> {
  const { data, error } = await db().from("candidats").update(champs).eq("id", id).eq("etape", etape).select("id");
  if (error) console.error(error);
  if (error || !data.length) return { erreur: "Enregistrement impossible. Cette étape est peut-être déjà validée." };
  revalidatePath(`/candidats/${id}`);
  return {};
}

/** The phone sends the audio straight to the private bucket, with a link that works once. */
export async function preparerEnvoi(id: string, type: string): Promise<Resultat & { url?: string; chemin?: string }> {
  if (!(await lire(id))) return { erreur: "Cet entretien est déjà validé." };
  const ext = type.includes("mp4") ? "m4a" : type.includes("webm") ? "webm" : "audio";
  const chemin = `${id}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await db().storage.from("entretiens").createSignedUploadUrl(chemin);
  if (error) return { erreur: "Le stockage ne répond pas. Réessaie dans un instant." };
  return { url: data.signedUrl, chemin };
}

export async function transcrireEntretien(id: string, chemin: string): Promise<Resultat> {
  if (!chemin.startsWith(`${id}/`) || !(await lire(id))) return { erreur: "Cet entretien est déjà validé." };
  const { data } = await db().storage.from("entretiens").createSignedUrl(chemin, 600);
  if (!data) return { erreur: "L'audio n'est pas arrivé. Réessaie." };
  try {
    const transcription = await transcrire(data.signedUrl, vars.ELEVENLABS_API_KEY);
    if (!transcription.length) return { erreur: "Aucune parole dans cet audio. Vérifie le micro et recommence." };
    return ecrire(id, { audio_path: chemin, transcription, rapport: null });
  } catch (e) {
    console.error(e);
    return { erreur: "La transcription n'a pas marché. L'audio est gardé, réessaie." };
  }
}

export async function redigerRapport(id: string): Promise<Resultat> {
  const c = await lire(id);
  if (!c?.transcription) return { erreur: "Pas de transcription pour cet entretien." };
  try {
    const rapport = await rediger(c.transcription, POSTES[c.poste], CONTRATS[c.contrat], {
      compte: vars.CLOUDFLARE_ACCOUNT_ID,
      cle: vars.CLOUDFLARE_AI_TOKEN,
    });
    return ecrire(id, { rapport });
  } catch (e) {
    console.error(e);
    return { erreur: "Le rapport n'a pas pu être écrit. La transcription est gardée, réessaie." };
  }
}

export async function recommencer(id: string): Promise<Resultat> {
  return ecrire(id, { transcription: null, rapport: null });
}

export async function validerEntretien(id: string, form: FormData): Promise<Resultat> {
  const c = await lire(id);
  if (!c?.rapport) return { erreur: "Cet entretien est déjà validé." };
  const essai_at = parisVersUtc(String(form.get("essai") ?? ""));
  if (!essai_at) return { erreur: "Choisis la date et l'heure de l'essai." };
  if (Date.parse(essai_at) < Date.now()) return { erreur: "La date de l'essai est déjà passée." };
  // Slack can't schedule a message more than 120 days ahead.
  if (Date.parse(essai_at) > Date.now() + 120 * 86_400_000) return { erreur: "Choisis une date dans les 4 prochains mois." };
  const resultat = await ecrire(id, { rapport: relire(c.rapport, (nom) => String(form.get(nom) ?? "")), essai_at, etape: "essai" });
  // A Slack failure doesn't undo the trial: the page then shows "Programmer le rappel".
  if (!resultat.erreur) await programmerRappel(id);
  return resultat;
}

const accesSlack = () => ({ jeton: vars.SLACK_BOT_TOKEN, canal: vars.SLACK_CHANNEL_ID });

async function lireEssai(id: string) {
  const c = await lire(id, "essai");
  return c?.essai_at ? { ...c, essai_at: c.essai_at } : null;
}

export async function programmerRappel(id: string): Promise<Resultat> {
  const c = await lireEssai(id);
  if (!c) return { erreur: "Aucun essai prévu pour ce candidat." };
  if (c.slack_message_id) return { erreur: "Le rappel est déjà programmé." };
  try {
    const slack_message_id = await envoyerSlack(texteRappel(c), dateRappel(c.essai_at), accesSlack());
    return ecrire(id, { slack_message_id }, "essai");
  } catch (e) {
    console.error(e);
    return { erreur: "Slack n'a pas accepté le rappel. Réessaie dans un instant." };
  }
}

/** For the demo: the same message, now. The scheduled one stays. */
export async function testerRappel(id: string): Promise<Resultat> {
  const c = await lireEssai(id);
  if (!c) return { erreur: "Aucun essai prévu pour ce candidat." };
  try {
    await envoyerSlack(`[Test] ${texteRappel(c)}`, null, accesSlack());
    return {};
  } catch (e) {
    console.error(e);
    return { erreur: "Slack n'a pas accepté le message. Réessaie dans un instant." };
  }
}

export async function enregistrerDebrief(id: string, form: FormData): Promise<Resultat> {
  const c = await lireEssai(id);
  if (!c) return { erreur: "Le débrief est déjà enregistré." };
  const lu = lireDebrief(c.contrat, (nom) => String(form.get(nom) ?? ""), parisMaintenant().slice(0, 10));
  if ("erreur" in lu) return lu;
  const { debrief } = lu;
  const resultat = await ecrire(id, { debrief, etape: debrief.decision === "oui" ? "validation" : "refuse" }, "essai");
  if (!resultat.erreur && c.slack_message_id && Date.parse(dateRappel(c.essai_at)) > Date.now()) {
    // The decision is saved: a reminder that can't be cancelled must not block it.
    await annulerSlack(c.slack_message_id, accesSlack()).catch(console.error);
  }
  return resultat;
}

export async function validerEmbauche(id: string, form: FormData): Promise<Resultat> {
  const email = String(form.get("email") ?? "").trim();
  const telephone = String(form.get("telephone") ?? "").trim() || null;
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: "Indique un email valide." };
  return ecrire(id, { email, telephone, etape: "embauche", valide_at: new Date().toISOString() }, "validation");
}
