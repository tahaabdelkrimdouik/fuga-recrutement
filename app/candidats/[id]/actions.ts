"use server";

import { revalidatePath } from "next/cache";
import { roleActuel } from "@/lib/acces";
import { parisMaintenant, parisVersUtc } from "@/lib/dates";
import { CONTRATS, db, ETAPES, MODIFIABLES, POSTES, vars, type Candidat, type Etape } from "@/lib/db";
import { lireDebrief } from "@/lib/debrief";
import { lireFiche } from "@/lib/fiche";
import { rediger, relire, transcrire } from "@/lib/rapport";
import { annulerSlack, dateRappel, envoyerSlack, texteRappel } from "@/lib/slack";

// Errors are returned, not thrown: production hides the message of a thrown error.
type Resultat = { erreur?: string };

/** Nothing when the candidate has left that step, or when this access can't act on it. */
async function lire(id: string, etape: Etape = "entretien", role = ETAPES[etape].role) {
  if ((await roleActuel()) !== role) return null;
  const { data } = await db().from("candidats").select("*").eq("id", id).eq("etape", etape).maybeSingle();
  return data as Candidat | null;
}

/** Only with the right access, and while the candidate is still at that step: a validated report is never overwritten. */
async function ecrire(id: string, champs: Partial<Candidat>, etape: Etape = "entretien", role = ETAPES[etape].role): Promise<Resultat> {
  if ((await roleActuel()) !== role) return { erreur: "Ton accès ne permet pas cette action. Reconnecte-toi avec le bon code." };
  const { data, error } = await db().from("candidats").update(champs).eq("id", id).eq("etape", etape).select("id");
  if (error) console.error(error);
  if (error || !data.length) return { erreur: "Enregistrement impossible. Cette étape est peut-être déjà validée." };
  revalidatePath(`/candidats/${id}`);
  return {};
}

/** The phone sends the audio straight to the private bucket, with a link that works once. */
export async function preparerEnvoi(id: string, type: string): Promise<Resultat & { url?: string; chemin?: string }> {
  if (!(await lire(id))) return { erreur: "Cet entretien est déjà validé, ou ton accès ne permet pas de le modifier." };
  const ext = type.includes("mp4") ? "m4a" : type.includes("webm") ? "webm" : "audio";
  const chemin = `${id}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await db().storage.from("entretiens").createSignedUploadUrl(chemin);
  if (error) return { erreur: "Le stockage ne répond pas. Réessaie dans un instant." };
  return { url: data.signedUrl, chemin };
}

export async function transcrireEntretien(id: string, chemin: string): Promise<Resultat> {
  if (!chemin.startsWith(`${id}/`) || !(await lire(id))) return { erreur: "Cet entretien est déjà validé, ou ton accès ne permet pas de le modifier." };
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

function lireDateEssai(form: FormData): { essai_at: string } | { erreur: string } {
  const essai_at = parisVersUtc(String(form.get("essai") ?? ""));
  if (!essai_at) return { erreur: "Choisis la date et l'heure de l'essai." };
  if (Date.parse(essai_at) < Date.now()) return { erreur: "La date de l'essai est déjà passée." };
  // Slack can't schedule a message more than 120 days ahead.
  if (Date.parse(essai_at) > Date.now() + 120 * 86_400_000) return { erreur: "Choisis une date dans les 4 prochains mois." };
  return { essai_at };
}

export async function validerEntretien(id: string, form: FormData): Promise<Resultat> {
  const c = await lire(id);
  if (!c?.rapport) return { erreur: "Cet entretien est déjà validé, ou ton accès ne permet pas de le modifier." };
  const date = lireDateEssai(form);
  if ("erreur" in date) return date;
  const { essai_at } = date;
  const resultat = await ecrire(id, { rapport: relire(c.rapport, (nom) => String(form.get(nom) ?? "")), essai_at, etape: "essai" });
  // A Slack failure doesn't undo the trial: the page then shows "Programmer le rappel".
  if (!resultat.erreur) await programmerRappel(id);
  return resultat;
}

const accesSlack = () => ({ jeton: vars.SLACK_BOT_TOKEN, canal: vars.SLACK_CHANNEL_ID });

async function lireEssai(id: string, role?: "rh") {
  const c = await lire(id, "essai", role);
  return c?.essai_at ? { ...c, essai_at: c.essai_at } : null;
}

export async function programmerRappel(id: string): Promise<Resultat> {
  return programmer(id);
}

async function programmer(id: string, role?: "rh"): Promise<Resultat> {
  const c = await lireEssai(id, role);
  if (!c) return { erreur: "Aucun essai prévu pour ce candidat." };
  if (c.slack_message_id) return { erreur: "Le rappel est déjà programmé." };
  try {
    const slack_message_id = await envoyerSlack(texteRappel(c), dateRappel(c.essai_at), accesSlack());
    return ecrire(id, { slack_message_id }, "essai", role);
  } catch (e) {
    console.error(e);
    return { erreur: "Slack n'a pas accepté le rappel. Réessaie dans un instant." };
  }
}

/** Takes back the scheduled reminder. False when Slack refuses: the old message will still leave. */
async function retirerRappel(c: Candidat): Promise<boolean> {
  if (!c.slack_message_id || !c.essai_at || Date.parse(dateRappel(c.essai_at)) <= Date.now()) return true;
  return annulerSlack(c.slack_message_id, accesSlack()).then(
    () => true,
    (e) => (console.error(e), false),
  );
}

const ANCIEN_RAPPEL = "C'est enregistré, mais l'ancien rappel partira quand même dans Slack. Préviens l'équipe.";

export async function deplacerEssai(id: string, form: FormData): Promise<Resultat> {
  const c = await lireEssai(id);
  if (!c) return { erreur: "Aucun essai prévu pour ce candidat." };
  const date = lireDateEssai(form);
  if ("erreur" in date) return date;
  const resultat = await ecrire(id, { ...date, slack_message_id: null }, "essai");
  if (resultat.erreur) return resultat;
  const retire = await retirerRappel(c);
  await programmer(id);
  return retire ? {} : { erreur: ANCIEN_RAPPEL };
}

/** RH corrects the profile. A new name or role must also reach the Slack reminder. */
export async function modifierFiche(id: string, form: FormData): Promise<Resultat & { id?: string }> {
  const { data } = await db().from("candidats").select("etape").eq("id", id).maybeSingle();
  const etape = MODIFIABLES.find((e) => e === data?.etape);
  const c = etape && (await lire(id, etape, "rh"));
  if (!c) return { erreur: "Cette fiche ne peut plus être modifiée." };
  const lu = await lireFiche(form);
  if ("erreur" in lu) return lu;
  const { fiche } = lu;
  const rappelFaux = c.slack_message_id !== null && (["prenom", "nom", "poste"] as const).some((k) => fiche[k] !== c[k]);
  const aRefaire = rappelFaux && c.essai_at !== null && Date.parse(dateRappel(c.essai_at)) > Date.now();
  const resultat = await ecrire(id, { ...fiche, ...(aRefaire && { slack_message_id: null }) }, etape, "rh");
  if (resultat.erreur) return resultat;
  if (fiche.cv_path && c.cv_path) await db().storage.from("cv").remove([c.cv_path]);
  if (aRefaire) {
    const retire = await retirerRappel(c);
    await programmer(id, "rh");
    if (!retire) return { erreur: ANCIEN_RAPPEL };
  }
  return { id };
}

/** The decision is final: the voice is no longer needed. The transcript stays with the report. */
async function effacerAudio(id: string) {
  const audios = db().storage.from("entretiens");
  const { data } = await audios.list(id);
  if (!data?.length) return;
  const { error } = await audios.remove(data.map((f) => `${id}/${f.name}`));
  if (error) console.error(error);
}

/** Before the trial by the restaurant, or after its yes by RH. After a trial, the debrief says no. */
export async function refuser(id: string, form: FormData): Promise<Resultat> {
  const raison = String(form.get("raison") ?? "").trim();
  if (!raison) return { erreur: "Explique le refus en une phrase ou deux." };
  const c = (await lire(id)) ?? (await lire(id, "validation"));
  if (!c) return { erreur: "Ce candidat n'est plus à cette étape, ou ton accès ne permet pas de le refuser." };
  const debrief = c.debrief ? { ...c.debrief, refus_rh: raison } : { decision: "non" as const, explication: raison };
  const resultat = await ecrire(id, { debrief, etape: "refuse" }, c.etape);
  if (!resultat.erreur) await effacerAudio(id);
  return resultat;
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
  if (!resultat.erreur) {
    // The decision is saved: a reminder that can't be cancelled must not block it.
    await retirerRappel(c);
    if (debrief.decision === "non") await effacerAudio(id);
  }
  return resultat;
}

export async function validerEmbauche(id: string, form: FormData): Promise<Resultat> {
  const email = String(form.get("email") ?? "").trim();
  const telephone = String(form.get("telephone") ?? "").trim() || null;
  if (!/^\S+@\S+\.\S+$/.test(email)) return { erreur: "Indique un email valide." };
  const resultat = await ecrire(id, { email, telephone, etape: "embauche", valide_at: new Date().toISOString() }, "validation");
  if (!resultat.erreur) await effacerAudio(id);
  return resultat;
}
