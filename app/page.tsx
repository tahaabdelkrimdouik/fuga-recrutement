import { Message } from "@/components/message";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { OUVERTES, StageFilter } from "@/components/stage-filter";
import { TicketList, type CandidatResume } from "@/components/ticket";
import { Button } from "@/components/ui/button";
import { exigerRole } from "@/lib/acces";
import { db, ETAPES, type Etape } from "@/lib/db";

export const dynamic = "force-dynamic";

const ORDRE: Etape[] = ["validation", "essai", "entretien", "embauche", "refuse"];

export default async function Home({ searchParams }: { searchParams: Promise<{ etape?: string }> }) {
  const role = await exigerRole();
  const choix = (await searchParams).etape;
  const active = OUVERTES.find((e) => e === choix);

  const { data, error } = await db()
    .from("candidats")
    .select("id, prenom, nom, poste, contrat, etape, essai_at, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const candidats = (data ?? []) as CandidatResume[];

  const parEtape = (etape: Etape) => candidats.filter((c) => c.etape === etape);
  const nombres = Object.fromEntries(ORDRE.map((e) => [e, parEtape(e).length])) as Record<Etape, number>;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Candidats"
        action={
          role === "rh" && (
            <Button asChild>
              <a href="/candidats/nouveau">Ajouter</a>
            </Button>
          )
        }
      />
      <StageFilter nombres={nombres} active={active} />

      {candidats.length === 0 && (
        <Message title="Aucun candidat pour le moment" description="Crée la première fiche après un appel RH" />
      )}
      {active && nombres[active] === 0 && (
        <Message title="Personne à cette étape" description="Touche l'étape une deuxième fois pour voir tout le monde" />
      )}

      {(active ? [active] : ORDRE).map(
        (etape) =>
          nombres[etape] > 0 && (
            <Section key={etape} title={ETAPES[etape].label} meta={ETAPES[etape].qui ?? undefined}>
              <TicketList candidats={parEtape(etape)} />
            </Section>
          ),
      )}
    </div>
  );
}
