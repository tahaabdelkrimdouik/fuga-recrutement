import { creer } from "@/app/candidats/nouveau/actions";
import { CandidateForm } from "@/components/candidate-form";
import { BackLink, PageHeader } from "@/components/page-header";
import { exigerRole } from "@/lib/acces";
import { CONTRATS, POSTES } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Nouveau() {
  await exigerRole("rh");
  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/">Candidats</BackLink>
      <div className="flex flex-col gap-8">
        <PageHeader title="Nouveau candidat" meta="À remplir par les RH après l'appel" />
        <CandidateForm postes={POSTES} contrats={CONTRATS} enregistrer={creer} />
      </div>
    </div>
  );
}
