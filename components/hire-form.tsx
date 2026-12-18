"use client";

import { useState, useTransition } from "react";
import { validerEmbauche } from "@/app/candidats/[id]/actions";
import { Note } from "@/components/info-list";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Candidat } from "@/lib/db";

/** RH checks the contact details, reads the report below, then confirms the hire. */
export function HireForm({ candidat: c }: { candidat: Pick<Candidat, "id" | "email" | "telephone"> }) {
  const [erreur, setErreur] = useState("");
  const [envoi, demarrer] = useTransition();

  return (
    <form
      // Sent before the page is ready, a form would otherwise put its content in the address.
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        demarrer(async () => {
          setErreur("");
          const resultat = await validerEmbauche(c.id, form).catch(() => ({ erreur: "Pas de connexion. Réessaie." }));
          setErreur(resultat.erreur ?? "");
        });
      }}
    >
      <FieldGroup>
        <Note>Relis le débrief et l'entretien plus bas. Vérifie aussi les coordonnées, elles partiront dans Payfit.</Note>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" defaultValue={c.email ?? ""} required autoComplete="off" />
          <FieldDescription>Pour inviter la personne à compléter son dossier</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="telephone">Téléphone</FieldLabel>
          <Input id="telephone" name="telephone" type="tel" defaultValue={c.telephone ?? ""} autoComplete="off" />
        </Field>
        {erreur && <FieldError>{erreur}</FieldError>}
        <Button type="submit" disabled={envoi}>
          {envoi ? "Enregistrement" : "Valider l'embauche"}
        </Button>
      </FieldGroup>
    </form>
  );
}
