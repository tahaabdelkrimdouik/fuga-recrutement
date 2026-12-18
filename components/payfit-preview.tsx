import { InfoList, Note } from "@/components/info-list";
import { jourLong } from "@/lib/dates";
import { CONTRATS, POSTES, type Candidat } from "@/lib/db";

const date = (jour: string) => jourLong(`${jour}T12:00:00Z`);

/** What would go to Payfit, and what nobody has asked for yet. */
export function PayfitPreview({ candidat: c }: { candidat: Candidat }) {
  return (
    <>
      <Note>Payfit n'est pas connecté, rien n'est envoyé. Voici la fiche salarié qui serait créée.</Note>
      <InfoList
        items={[
          { label: "Prénom", value: c.prenom },
          { label: "Nom", value: c.nom },
          { label: "Email", value: c.email },
          { label: "Téléphone", value: c.telephone },
          { label: "Poste", value: POSTES[c.poste] },
          { label: "Contrat", value: CONTRATS[c.contrat] },
          { label: "Début", value: c.debrief?.debut && date(c.debrief.debut) },
          ...(c.debrief?.fin ? [{ label: "Fin", value: date(c.debrief.fin) }] : []),
          ...(c.debrief?.heures ? [{ label: "Heures", value: `${c.debrief.heures} h disponibles par semaine` }] : []),
        ]}
      />
      <h3 className="pt-3 text-base font-bold">À compléter dans Payfit</h3>
      <InfoList
        items={[
          { label: "RH", value: "Salaire, temps de travail, période d'essai" },
          { label: "Salarié", value: "Adresse, date et lieu de naissance, nationalité, numéro de sécurité sociale, IBAN" },
        ]}
      />
      <p className="text-sm text-muted-foreground">Ces données sensibles ne sont pas demandées ni gardées ici.</p>
    </>
  );
}
