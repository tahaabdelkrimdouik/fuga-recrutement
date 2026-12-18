"use client";

import { useState, useTransition } from "react";
import { deplacerEssai, refuser } from "@/app/candidats/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  ouvrir: string;
  envoyer: string;
  destructive?: boolean;
  action: (form: FormData) => Promise<{ erreur?: string }>;
  children: React.ReactNode;
};

/** A less common action: one quiet button, and its form only once tapped. */
function FormulaireReplie({ ouvrir, envoyer, destructive, action, children }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoi, demarrer] = useTransition();

  if (!ouvert) {
    return (
      <Button variant="outline" onClick={() => setOuvert(true)}>
        {ouvrir}
      </Button>
    );
  }
  return (
    <form
      // Sent before the page is ready, a form would otherwise put its content in the address.
      method="post"
      className="border bg-card p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        demarrer(async () => {
          setErreur("");
          const resultat = await action(form).catch(() => ({ erreur: "Pas de connexion. Ta saisie est gardée ici, réessaie." }));
          if (resultat.erreur) setErreur(resultat.erreur);
          else setOuvert(false);
        });
      }}
    >
      <FieldGroup>
        {children}
        {erreur && <FieldError>{erreur}</FieldError>}
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="ghost" disabled={envoi} onClick={() => setOuvert(false)}>
            Annuler
          </Button>
          <Button type="submit" variant={destructive ? "destructive" : "outline"} disabled={envoi}>
            {envoi ? "Enregistrement" : envoyer}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export function RefusalForm({ id }: { id: string }) {
  return (
    <FormulaireReplie ouvrir="Ne pas retenir" envoyer="Confirmer le refus" destructive action={(form) => refuser(id, form)}>
      <Field>
        <FieldLabel htmlFor="raison">Pourquoi ce refus</FieldLabel>
        <Textarea id="raison" name="raison" required />
        <FieldDescription>L'enregistrement audio sera effacé</FieldDescription>
      </Field>
    </FormulaireReplie>
  );
}

export function TrialDateForm({ id, essai, essaiMin }: { id: string; essai: string; essaiMin: string }) {
  return (
    <FormulaireReplie ouvrir="Déplacer l'essai" envoyer="Déplacer" action={(form) => deplacerEssai(id, form)}>
      <Field>
        <FieldLabel htmlFor="essai">Nouvelle date</FieldLabel>
        <Input id="essai" name="essai" type="datetime-local" min={essaiMin} defaultValue={essai} required />
        <FieldDescription>Le rappel Slack suit la nouvelle date</FieldDescription>
      </Field>
    </FormulaireReplie>
  );
}
