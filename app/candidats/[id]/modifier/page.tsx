import { notFound, redirect } from "next/navigation";
import { modifierFiche } from "@/app/candidats/[id]/actions";
import { CandidateForm } from "@/components/candidate-form";
import { BackLink, PageHeader } from "@/components/page-header";
import { exigerRole } from "@/lib/acces";
import { CONTRATS, db, MODIFIABLES, POSTES, type Candidat } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Modifier({ params }: { params: Promise<{ id: string }> }) {
  await exigerRole("rh");
  const { id } = await params;
  const { data } = await db().from("candidats").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as Candidat;
  if (!MODIFIABLES.includes(c.etape)) redirect(`/candidats/${id}`);
  return (
    <div className="flex flex-col gap-2">
      <BackLink href={`/candidats/${id}`}>Retour à la fiche</BackLink>
      <div className="flex flex-col gap-8">
        <PageHeader title="Modifier la fiche" meta={`${c.prenom} ${c.nom}`} />
        <CandidateForm candidat={c} postes={POSTES} contrats={CONTRATS} enregistrer={modifierFiche.bind(null, id)} />
      </div>
    </div>
  );
}
