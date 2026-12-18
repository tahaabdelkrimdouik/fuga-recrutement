export type Debrief = {
  decision: "oui" | "non";
  explication: string;
  // Dates are "2027-01-12". Only for a yes, and only the ones the contract needs.
  debut?: string;
  fin?: string;
  heures?: number;
  // The team said yes and RH said no.
  refus_rh?: string;
};

export const DECISIONS = { oui: "Oui", non: "Non" } as const;

const estDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** CDI: start. CDD: start and end. Extra: start, end and hours per week. A no only needs its reason. */
export function lireDebrief(contrat: "CDI" | "CDD" | "extra", champ: (nom: string) => string, aujourdhui: string): { debrief: Debrief } | { erreur: string } {
  const decision = champ("decision");
  const explication = champ("explication").trim();
  if (decision !== "oui" && decision !== "non") return { erreur: "Choisis oui ou non." };
  if (!explication) return { erreur: "Explique la décision en une phrase ou deux." };
  if (decision === "non") return { debrief: { decision, explication } };

  const debut = champ("debut");
  if (!estDate(debut)) return { erreur: "Indique la date de début." };
  if (debut < aujourdhui) return { erreur: "La date de début est déjà passée." };
  if (contrat === "CDI") return { debrief: { decision, explication, debut } };

  const fin = champ("fin");
  if (!estDate(fin)) return { erreur: "Indique la date de fin." };
  if (fin < debut) return { erreur: "La date de fin est avant la date de début." };
  if (contrat === "CDD") return { debrief: { decision, explication, debut, fin } };

  const heures = Number(champ("heures"));
  if (!Number.isInteger(heures) || heures < 1 || heures > 48) return { erreur: "Indique les heures disponibles par semaine, entre 1 et 48." };
  return { debrief: { decision, explication, debut, fin, heures } };
}
