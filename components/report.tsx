"use client";

import { useState, useTransition } from "react";
import { recommencer, validerEntretien } from "@/app/candidats/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NON_MENTIONNE, type Point, type Rapport, type Replique } from "@/lib/rapport";

const LISTES = { points_forts: "Points forts", points_vigilance: "Points de vigilance" } as const;
const INFOS = { experience: "Expérience", disponibilites: "Disponibilités" } as const;
const listes = Object.entries(LISTES) as [keyof typeof LISTES, string][];
const infos = Object.entries(INFOS) as [keyof typeof INFOS, string][];

function Citation({ point, brouillon }: { point: Point; brouillon?: boolean }) {
  if (point.citation) return <p className="border-l-2 border-primary pl-3 text-sm text-muted-foreground">« {point.citation} »</p>;
  if (brouillon && point.texte !== NON_MENTIONNE) return <p className="text-sm text-destructive">Phrase introuvable dans l'entretien, à vérifier</p>;
  return null;
}

/** The draft written by the AI. The manager corrects it, then sets the trial. */
export function ReportForm({ id, rapport, essaiMin }: { id: string; rapport: Rapport; essaiMin: string }) {
  const [erreur, setErreur] = useState("");
  const [envoi, demarrer] = useTransition();

  const lancer = (action: () => Promise<{ erreur?: string }>) =>
    demarrer(async () => {
      setErreur("");
      const resultat = await action().catch(() => ({ erreur: "Pas de connexion. Tes corrections sont gardées ici, réessaie." }));
      setErreur(resultat.erreur ?? "");
    });

  return (
    // onSubmit and not action: React empties the form after an action, and an error would lose the corrections.
    <form
      // Sent before the page is ready, a form would otherwise put its content in the address.
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        lancer(() => validerEntretien(id, form));
      }}
    >
      <FieldGroup>
        <p className="border bg-card p-4">Brouillon écrit par l'IA. Relis et corrige avant de valider. Vide un champ pour supprimer un point.</p>
        {listes.map(([nom, titre]) => (
          <FieldSet key={nom}>
            <FieldLegend>{titre}</FieldLegend>
            {rapport[nom].map((point, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Textarea name={`${nom}.${i}`} defaultValue={point.texte} aria-label={`${titre}, ${i + 1}`} rows={2} />
                <Citation point={point} brouillon />
              </div>
            ))}
            <Input name={`${nom}.plus`} placeholder="Ajouter un point" aria-label={`${titre}, ajouter un point`} autoComplete="off" />
          </FieldSet>
        ))}
        {infos.map(([nom, titre]) => (
          <Field key={nom}>
            <FieldLabel htmlFor={nom}>{titre}</FieldLabel>
            <Textarea id={nom} name={nom} defaultValue={rapport[nom].texte} />
            <Citation point={rapport[nom]} brouillon />
          </Field>
        ))}
        <Field>
          <FieldLabel htmlFor="essai">Date et heure de l'essai</FieldLabel>
          <Input id="essai" name="essai" type="datetime-local" min={essaiMin} required />
          <FieldDescription>Heure d'arrivée du candidat au restaurant</FieldDescription>
        </Field>
        {erreur && <FieldError>{erreur}</FieldError>}
        <Button type="submit" disabled={envoi}>
          {envoi ? "Enregistrement" : "Valider et planifier l'essai"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={envoi}
          onClick={() => window.confirm("Effacer ce rapport et refaire l'entretien ?") && lancer(() => recommencer(id))}
        >
          Refaire l'entretien
        </Button>
      </FieldGroup>
    </form>
  );
}

/** The report once validated. */
export function Report({ rapport }: { rapport: Rapport }) {
  const blocs: [string, Point[]][] = [
    ...listes.map(([nom, titre]): [string, Point[]] => [titre, rapport[nom]]),
    ...infos.map(([nom, titre]): [string, Point[]] => [titre, [rapport[nom]]]),
  ];
  return (
    <div className="flex flex-col gap-6 border bg-card p-4">
      {blocs.map(([titre, points]) => (
        <div key={titre} className="flex flex-col gap-3">
          <h3 className="text-base font-bold">{titre}</h3>
          {points.length === 0 && <p className="text-muted-foreground">Aucun</p>}
          {points.map((point, i) => (
            <div key={i} className="flex flex-col gap-1">
              <p>{point.texte}</p>
              <Citation point={point} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Transcript({ repliques }: { repliques: Replique[] }) {
  return (
    <details className="border bg-card">
      <summary className="flex min-h-11 cursor-pointer items-center px-4 font-medium text-primary hover:underline">Lire la transcription</summary>
      <div className="flex flex-col gap-3 px-4 pb-4">
        {repliques.map((r, i) => (
          <p key={i}>
            <span className="font-mono text-xs text-muted-foreground">{r.qui} </span>
            {r.texte}
          </p>
        ))}
      </div>
    </details>
  );
}
