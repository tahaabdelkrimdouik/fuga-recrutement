"use client";

import { useState, useTransition } from "react";
import { programmerRappel, testerRappel } from "@/app/candidats/[id]/actions";
import { Note } from "@/components/info-list";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";

type Props = { id: string; texte: string; quand: string; programme: boolean; passe: boolean; peutAgir: boolean };

/** What the team will read in Slack, when it leaves, and a button to see it now. */
export function SlackReminder({ id, texte, quand, programme, passe, peutAgir }: Props) {
  const [erreur, setErreur] = useState("");
  const [teste, setTeste] = useState(false);
  const [envoi, demarrer] = useTransition();

  const lancer = (action: () => Promise<{ erreur?: string }>, reussi?: () => void) =>
    demarrer(async () => {
      setErreur("");
      setTeste(false);
      const resultat = await action().catch(() => ({ erreur: "Pas de connexion. Réessaie." }));
      if (resultat.erreur) setErreur(resultat.erreur);
      else reussi?.();
    });

  return (
    <>
      <Note>{texte}</Note>
      <p className={programme ? "font-medium" : "text-destructive"}>
        {!programme ? "Le rappel n'est pas programmé" : passe ? "Rappel envoyé" : `Départ prévu ${quand}`}
      </p>
      {!programme && peutAgir && (
        <Button disabled={envoi} onClick={() => lancer(() => programmerRappel(id))}>
          Programmer le rappel
        </Button>
      )}
      {peutAgir && (
        <Button variant="outline" disabled={envoi} onClick={() => lancer(() => testerRappel(id), () => setTeste(true))}>
          Envoyer un test maintenant
        </Button>
      )}
      <div role="status">{teste && <p className="text-sm text-muted-foreground">Test envoyé dans Slack. Le rappel prévu ne change pas.</p>}</div>
      {erreur && <FieldError>{erreur}</FieldError>}
    </>
  );
}
