import { env } from "cloudflare:workers";
import { createClient } from "@supabase/supabase-js";
import type { Debrief } from "@/lib/debrief";
import type { AppelIA, Rapport, Replique } from "@/lib/rapport";
import type { Role } from "@/lib/session";

export const vars = env as unknown as Record<string, string>;
export const ia = () => (env as unknown as { AI: { run: AppelIA } }).AI;

// Server only: the secret key bypasses RLS, never send it to the browser.
export function db() {
  if (!vars.SUPABASE_URL || !vars.SUPABASE_SECRET_KEY) {
    throw new Error("SUPABASE_URL ou SUPABASE_SECRET_KEY manquant dans .dev.vars / secrets Cloudflare");
  }
  return createClient(vars.SUPABASE_URL, vars.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false },
  });
}

export type Candidat = {
  id: string;
  created_at: string;
  prenom: string;
  nom: string;
  telephone: string | null;
  email: string | null;
  poste: "salle" | "cuisine";
  contrat: "CDI" | "CDD" | "extra";
  notes_rh: string | null;
  cv_path: string | null;
  etape: Etape;
  audio_path: string | null;
  transcription: Replique[] | null;
  rapport: Rapport | null;
  essai_at: string | null;
  slack_message_id: string | null;
  debrief: Debrief | null;
  valide_at: string | null;
};

export type Etape = "entretien" | "essai" | "validation" | "embauche" | "refuse";

// role: the only access that can act at this step. rang: position on the StageRail (0 = appel RH, already done when the fiche exists).
export const ETAPES: Record<Etape, { label: string; court: string; qui: string | null; role: Role | null; rang: number }> = {
  entretien: { label: "Entretien à faire", court: "Entretien", qui: "Manager ou chef", role: "resto", rang: 1 },
  essai: { label: "Essai planifié", court: "Essai", qui: "Équipe du restaurant", role: "resto", rang: 2 },
  validation: { label: "À valider", court: "Validation", qui: "RH", role: "rh", rang: 3 },
  embauche: { label: "Embauché", court: "Embauche", qui: null, role: null, rang: 4 },
  refuse: { label: "Non retenu", court: "Refus", qui: null, role: null, rang: 0 },
};

// After the debrief, changing the contract would no longer match its dates.
export const MODIFIABLES: Etape[] = ["entretien", "essai"];

export const POSTES = { salle: "Salle", cuisine: "Cuisine" } as const;
export const CONTRATS = { CDI: "CDI", CDD: "CDD", extra: "Extra" } as const;
