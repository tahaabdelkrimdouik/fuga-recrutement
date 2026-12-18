import { Check } from "lucide-react";
import { ETAPES, type Etape } from "@/lib/db";
import { cn } from "@/lib/utils";

const RAIL = ["Appel", "Entretien", "Essai", "Validation", "Embauche"];

/** The 5 steps as stamps on the ticket: done, in progress, still to come. */
export function StageRail({ etape }: { etape: Etape }) {
  const { rang } = ETAPES[etape];
  const refus = etape === "refuse";
  return (
    <ol className="grid grid-cols-5 gap-1">
      {RAIL.map((nom, i) => {
        const fait = !refus && (i < rang || etape === "embauche");
        const enCours = !refus && !fait && i === rang;
        return (
          <li key={nom} aria-current={enCours ? "step" : undefined} className="flex min-w-0 flex-col gap-1">
            <span
              className={cn(
                "flex h-8 items-center justify-center border font-mono text-sm",
                fait && "border-foreground bg-foreground text-background",
                enCours && "border-primary bg-primary text-primary-foreground",
                !fait && !enCours && "text-muted-foreground",
              )}
            >
              {fait ? <Check aria-label="Fait" className="size-4" /> : i + 1}
            </span>
            <span className={cn("text-xs", enCours ? "font-medium" : "text-muted-foreground")}>{nom}</span>
          </li>
        );
      })}
    </ol>
  );
}
