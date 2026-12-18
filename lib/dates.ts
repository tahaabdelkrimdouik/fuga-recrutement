// The server runs in UTC, the restaurants are in Paris.
const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...options });
  return (iso: string) => f.format(new Date(iso));
};

export const jour = format({ day: "numeric", month: "short" });
export const jourLong = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const heure = format({ hour: "2-digit", minute: "2-digit" });
export const jourHeure = format({ weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// "2027-01-12T18:00:00"
const enParis = (date: Date) => date.toLocaleString("sv-SE", { timeZone: "Europe/Paris" }).replace(" ", "T");

/** Now, in the format of a date field. */
export const parisMaintenant = () => enParis(new Date()).slice(0, 16);

/** A stored date, in the format of a date field. */
export const utcVersParis = (iso: string) => enParis(new Date(iso)).slice(0, 16);

/** "2027-01-12T18:00" typed in a date field means Paris time, whatever the phone or the server says. */
export function parisVersUtc(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return null;
  const naif = Date.parse(`${local}Z`);
  if (Number.isNaN(naif)) return null;
  const heureParis = Date.parse(`${enParis(new Date(naif))}Z`);
  return new Date(naif - (heureParis - naif)).toISOString();
}
