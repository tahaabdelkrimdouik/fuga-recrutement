"use client";

import { useState, useTransition } from "react";
import { enregistrerDebrief } from "@/app/candidats/[id]/actions";
import { ChoiceField } from "@/components/choice-field";
import { InfoList, Note } from "@/components/info-list";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { jourLong } from "@/lib/dates";
import type { Candidat } from "@/lib/db";
import { DECISIONS, type Debrief } from "@/lib/debrief";

type Props = { id: string; contrat: Candidat["contrat"]; aujourdhui: string };

/** The team's decision after the trial. The dates depend on the contract. */
export function DebriefForm({ id, contrat, aujourdhui }: Props) {
  const [decision, setDecision] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, demarrer] = useTransition();

  return (
    // onSubmit and not action: React empties the form after an action, and an error would lose the text.
    <form
      // Sent before the page is ready, a form would otherwise put its content in the address.
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        demarrer(async () => {
          setErreur("");
          const resultat = await enregistrerDebrief(id, form).catch(() => ({ erreur: "Pas de connexion. Ton texte est gardé ici, réessaie." }));
          setErreur(resultat.erreur ?? "");
        });
      }}
    >
      <FieldGroup>
        <ChoiceField name="decision" legend="On embauche ?" options={DECISIONS} value={decision} onChange={setDecision} />
        <Field>
          <FieldLabel htmlFor="explication">Pourquoi</FieldLabel>
          <Textarea id="explication" name="explication" required />
          <FieldDescription>Toujours demandé, pour un oui comme pour un non</FieldDescription>
        </Field>
        {decision === "oui" && (
          <Field>
            <FieldLabel htmlFor="debut">Date de début</FieldLabel>
            <Input id="debut" name="debut" type="date" min={aujourdhui} required />
          </Field>
        )}
        {decision === "oui" && contrat !== "CDI" && (
          <Field>
            <FieldLabel htmlFor="fin">Date de fin</FieldLabel>
            <Input id="fin" name="fin" type="date" min={aujourdhui} required />
          </Field>
        )}
        {decision === "oui" && contrat === "extra" && (
          <Field>
            <FieldLabel htmlFor="heures">Heures disponibles par semaine</FieldLabel>
            <Input id="heures" name="heures" type="number" inputMode="numeric" min={1} max={48} required />
          </Field>
        )}
        {erreur && <FieldError>{erreur}</FieldError>}
        <Button type="submit" disabled={envoi}>
          {envoi ? "Enregistrement" : decision === "non" ? "Enregistrer le refus" : "Envoyer aux RH"}
        </Button>
      </FieldGroup>
    </form>
  );
}

const date = (jour: string) => jourLong(`${jour}T12:00:00Z`);

/** The decision once sent. */
export function DebriefSummary({ debrief: d }: { debrief: Debrief }) {
  return (
    <>
      <InfoList
        items={[
          { label: "Embauche", value: DECISIONS[d.decision] },
          ...(d.debut ? [{ label: "Début", value: date(d.debut) }] : []),
          ...(d.fin ? [{ label: "Fin", value: date(d.fin) }] : []),
          ...(d.heures ? [{ label: "Heures", value: `${d.heures} h par semaine` }] : []),
        ]}
      />
      <Note>{d.explication}</Note>
    </>
  );
}
