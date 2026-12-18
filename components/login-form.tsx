"use client";

import { useState, useTransition } from "react";
import { entrer } from "@/app/connexion/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [erreur, setErreur] = useState("");
  const [envoi, demarrer] = useTransition();
  return (
    <form
      // Sent before the page is ready, a form would otherwise put its content in the address.
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        const code = String(new FormData(e.currentTarget).get("code") ?? "");
        demarrer(async () => {
          const resultat = await entrer(code).catch(() => ({ erreur: "Pas de connexion. Réessaie." }));
          if (resultat.erreur) setErreur(resultat.erreur);
          // Full load: the header and every page depend on the access.
          else window.location.assign("/");
        });
      }}
    >
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="code">Code d'accès</FieldLabel>
          <Input id="code" name="code" type="password" required autoComplete="current-password" />
          <FieldDescription>Il reste enregistré 30 jours sur ce téléphone</FieldDescription>
        </Field>
        {erreur && <FieldError>{erreur}</FieldError>}
        <Button type="submit" disabled={envoi}>
          {envoi ? "Connexion" : "Entrer"}
        </Button>
      </FieldGroup>
    </form>
  );
}
