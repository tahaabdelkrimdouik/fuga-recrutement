import { notFound } from "next/navigation";
import { DebriefForm, DebriefSummary } from "@/components/debrief";
import { RefusalForm, TrialDateForm } from "@/components/follow-up";
import { HireForm } from "@/components/hire-form";
import { InfoList, Note, TextLink } from "@/components/info-list";
import { InterviewRecorder } from "@/components/interview-recorder";
import { BackLink } from "@/components/page-header";
import { PayfitPreview } from "@/components/payfit-preview";
import { Report, ReportForm, Transcript } from "@/components/report";
import { Columns, Section } from "@/components/section";
import { SlackReminder } from "@/components/slack-reminder";
import { Ticket } from "@/components/ticket";
import { exigerRole } from "@/lib/acces";
import { heure, jourHeure, jourLong, parisMaintenant, utcVersParis } from "@/lib/dates";
import { db, ETAPES, MODIFIABLES, POSTES, type Candidat } from "@/lib/db";
import { dateRappel, texteRappel } from "@/lib/slack";

export const dynamic = "force-dynamic";

export default async function Fiche({ params }: { params: Promise<{ id: string }> }) {
  const role = await exigerRole();
  const { id } = await params;
  const supabase = db();
  const { data } = await supabase.from("candidats").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as Candidat;
  const peutAgir = ETAPES[c.etape].role === role;

  // Private bucket: a link valid 1 hour.
  const cvUrl = c.cv_path
    ? (await supabase.storage.from("cv").createSignedUrl(c.cv_path, 3600)).data?.signedUrl
    : null;

  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/">Candidats</BackLink>
      <Columns>
        <div className="flex flex-col gap-8">
          <Ticket candidat={c} />
          <Section title="Appel RH">
            <InfoList
              items={[
                { label: "Téléphone", value: c.telephone && <TextLink href={`tel:${c.telephone}`}>{c.telephone}</TextLink> },
                { label: "Email", value: c.email && <TextLink href={`mailto:${c.email}`}>{c.email}</TextLink> },
                { label: "CV", value: cvUrl && <TextLink href={cvUrl} target="_blank" rel="noreferrer">Ouvrir le CV</TextLink> },
              ]}
            />
            {c.notes_rh && <Note>{c.notes_rh}</Note>}
            {role === "rh" && MODIFIABLES.includes(c.etape) && <TextLink href={`/candidats/${c.id}/modifier`}>Modifier la fiche</TextLink>}
          </Section>
        </div>
        <div className="flex flex-col gap-8">
          {c.etape === "validation" && peutAgir && (
            <Section title="Validation RH">
              <HireForm candidat={c} />
              <RefusalForm id={c.id} />
            </Section>
          )}
          {c.debrief?.refus_rh && (
            <Section title="Refus des RH">
              <Note>{c.debrief.refus_rh}</Note>
            </Section>
          )}
          {c.etape === "embauche" && role === "rh" && (
            <Section title="Fiche Payfit" meta="Simulation">
              <PayfitPreview candidat={c} />
            </Section>
          )}
          {c.etape === "essai" && c.essai_at && (
            <Section title="Rappel Slack" meta="2 h avant l'essai">
              <SlackReminder
                id={c.id}
                peutAgir={peutAgir}
                texte={texteRappel({ ...c, essai_at: c.essai_at })}
                quand={jourHeure(dateRappel(c.essai_at))}
                programme={c.slack_message_id !== null}
                passe={Date.parse(dateRappel(c.essai_at)) <= Date.now()}
              />
              {peutAgir && <TrialDateForm id={c.id} essai={utcVersParis(c.essai_at)} essaiMin={parisMaintenant()} />}
            </Section>
          )}
          {c.etape === "essai" && peutAgir && (
            <Section title="Débrief de l'essai">
              <DebriefForm id={c.id} contrat={c.contrat} aujourdhui={parisMaintenant().slice(0, 10)} />
            </Section>
          )}
          {c.debrief && (
            <Section title={c.essai_at ? "Débrief de l'essai" : "Refus avant l'essai"}>
              <DebriefSummary debrief={c.debrief} />
            </Section>
          )}
          {c.essai_at && (
            <Section title="Créneau Skello" meta="Simulation">
              <Note>Skello n'est pas connecté, rien n'est envoyé. Voici le créneau qui serait créé.</Note>
              <InfoList
                items={[
                  { label: "Personne", value: `${c.prenom} ${c.nom}` },
                  { label: "Poste", value: `${POSTES[c.poste]}, essai` },
                  { label: "Jour", value: jourLong(c.essai_at) },
                  { label: "Arrivée", value: heure(c.essai_at) },
                  { label: "Fin", value: "À compléter dans Skello" },
                ]}
              />
            </Section>
          )}
          <Section title="Entretien">
            {c.etape !== "entretien" && c.rapport && <Report rapport={c.rapport} />}
            {!c.rapport && !(c.etape === "entretien" && peutAgir) && <Note>Pas encore de rapport d'entretien.</Note>}
            {c.etape === "entretien" && c.rapport && !peutAgir && <Note>L'équipe du restaurant relit encore le rapport écrit par l'IA.</Note>}
            {c.etape === "entretien" && peutAgir && c.rapport && <ReportForm id={c.id} rapport={c.rapport} essaiMin={parisMaintenant()} />}
            {c.etape === "entretien" && peutAgir && !c.rapport && <InterviewRecorder id={c.id} transcrit={c.transcription !== null} />}
            {c.transcription && <Transcript repliques={c.transcription} />}
            {c.etape === "entretien" && peutAgir && <RefusalForm id={c.id} />}
          </Section>
        </div>
      </Columns>
    </div>
  );
}
