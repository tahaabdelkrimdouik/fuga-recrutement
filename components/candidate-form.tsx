"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ChoiceField } from "@/components/choice-field";
import { Columns, Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Candidat } from "@/lib/db";

type Props = {
  candidat?: Candidat;
  postes: Record<string, string>;
  contrats: Record<string, string>;
  enregistrer: (form: FormData) => Promise<{ erreur?: string; id?: string }>;
};

/** The RH profile, to create or to correct. */
export function CandidateForm({ candidat: c, postes, contrats, enregistrer }: Props) {
  const router = useRouter();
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
          const resultat = await enregistrer(form).catch(() => ({ erreur: "Pas de connexion. Ta saisie est gardée ici, réessaie.", id: undefined }));
          if (resultat.id) router.push(`/candidats/${resultat.id}`);
          else setErreur(resultat.erreur ?? "");
        });
      }}
    >
      <Columns>
        <Section title="Coordonnées">
          <FieldGroup>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="prenom">Prénom</FieldLabel>
                <Input id="prenom" name="prenom" defaultValue={c?.prenom} required autoComplete="off" />
              </Field>
              <Field>
                <FieldLabel htmlFor="nom">Nom</FieldLabel>
                <Input id="nom" name="nom" defaultValue={c?.nom} required autoComplete="off" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="telephone">Téléphone</FieldLabel>
              <Input id="telephone" name="telephone" type="tel" defaultValue={c?.telephone ?? ""} autoComplete="off" />
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" name="email" type="email" defaultValue={c?.email ?? ""} autoComplete="off" />
            </Field>
          </FieldGroup>
        </Section>
        <Section title="Profil">
          <FieldGroup>
            <ChoiceField name="poste" legend="Poste visé" options={postes} defaultValue={c?.poste} />
            <ChoiceField name="contrat" legend="Contrat" options={contrats} defaultValue={c?.contrat} />
            <Field>
              <FieldLabel htmlFor="cv">{c?.cv_path ? "Remplacer le CV" : "CV"}</FieldLabel>
              <Input id="cv" name="cv" type="file" accept=".pdf,.doc,.docx,image/*" />
              <FieldDescription>PDF, Word ou photo, 10 Mo maximum</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="notes_rh">Notes sur le profil</FieldLabel>
              <Textarea id="notes_rh" name="notes_rh" defaultValue={c?.notes_rh ?? ""} />
            </Field>
            {erreur && <FieldError>{erreur}</FieldError>}
            <Button type="submit" disabled={envoi}>
              {envoi ? "Enregistrement" : c ? "Enregistrer la fiche" : "Créer la fiche"}
            </Button>
          </FieldGroup>
        </Section>
      </Columns>
    </form>
  );
}
