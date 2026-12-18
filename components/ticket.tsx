import { ChevronRight } from "lucide-react";
import { StageRail } from "@/components/stage-rail";
import { jour, jourHeure } from "@/lib/dates";
import { CONTRATS, ETAPES, POSTES, type Candidat } from "@/lib/db";
import { cn } from "@/lib/utils";

export type CandidatResume = Pick<Candidat, "id" | "prenom" | "nom" | "poste" | "contrat" | "etape" | "essai_at" | "created_at">;

const COULEUR = { salle: "bg-salle", cuisine: "bg-cuisine" } as const;

/** A row of tickets. The stub gives the role, by color and by name. */
export function TicketList({ candidats }: { candidats: CandidatResume[] }) {
  return (
    <ul className="grid gap-2 md:grid-cols-2">
      {candidats.map((c) => (
        <li key={c.id}>
          <a href={`/candidats/${c.id}`} className="flex h-full border bg-card transition-colors hover:bg-muted">
            <span className={cn("flex w-16 shrink-0 items-center justify-center border-r-2 border-dashed border-background font-mono text-xs text-ticket-foreground", COULEUR[c.poste])}>
              {POSTES[c.poste]}
            </span>
            <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-3">
              <span className="text-base font-bold wrap-anywhere">
                {c.prenom} {c.nom}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {CONTRATS[c.contrat]}, {c.etape === "essai" && c.essai_at ? `essai ${jourHeure(c.essai_at)}` : `appel le ${jour(c.created_at)}`}
              </span>
            </span>
            <ChevronRight aria-hidden className="mr-3 size-4 shrink-0 self-center text-muted-foreground" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The full ticket, at the top of the candidate page. */
export function Ticket({ candidat: c }: { candidat: CandidatResume }) {
  const { label, qui } = ETAPES[c.etape];
  return (
    <article className="overflow-hidden bg-card">
      <div className={cn("flex flex-col gap-6 px-4 pt-4 pb-6 text-ticket-foreground", COULEUR[c.poste])}>
        <p className="flex justify-between gap-4 font-mono text-sm">
          <span>
            {POSTES[c.poste]}, {CONTRATS[c.contrat]}
          </span>
          <span>Appel le {jour(c.created_at)}</span>
        </p>
        <h1 className="text-3xl font-bold wrap-anywhere">
          {c.prenom} {c.nom}
        </h1>
      </div>
      <div className="relative">
        <span aria-hidden className="absolute -top-2 -left-2 size-4 rounded-full bg-background" />
        <span aria-hidden className="absolute -top-2 -right-2 size-4 rounded-full bg-background" />
        <div className="mx-3 border-t-2 border-dashed border-background" />
      </div>
      <div className="flex flex-col gap-4 border-x border-b px-4 pt-4 pb-4">
        <div>
          <p className="text-xl font-bold">{label}</p>
          {qui && <p className="font-mono text-xs text-muted-foreground">À faire par : {qui}</p>}
          {c.etape === "essai" && c.essai_at && <p className="font-mono text-sm">{jourHeure(c.essai_at)}</p>}
        </div>
        <StageRail etape={c.etape} />
      </div>
    </article>
  );
}
