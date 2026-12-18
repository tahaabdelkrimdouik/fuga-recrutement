import { ETAPES, type Etape } from "@/lib/db";
import { cn } from "@/lib/utils";

export const OUVERTES = ["entretien", "essai", "validation"] as const satisfies Etape[];

type Props = { nombres: Record<Etape, number>; active?: Etape };

/** How many candidates wait at each step. Tap one to see only that step, tap again to see all. */
export function StageFilter({ nombres, active }: Props) {
  return (
    <nav aria-label="Filtrer par étape" className="grid grid-cols-3 divide-x border bg-card">
      {OUVERTES.map((etape) => {
        const choisi = etape === active;
        return (
          <a
            key={etape}
            href={choisi ? "/" : `/?etape=${etape}`}
            aria-current={choisi ? "true" : undefined}
            className={cn("flex flex-col gap-1 p-3 transition-colors", choisi ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
          >
            <span className={cn("text-3xl font-bold tabular-nums", !choisi && nombres[etape] === 0 && "text-muted-foreground")}>
              {nombres[etape]}
            </span>
            <span className="text-sm font-medium">{ETAPES[etape].court}</span>
          </a>
        );
      })}
    </nav>
  );
}
