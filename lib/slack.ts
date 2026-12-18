// No Cloudflare import here, so the tests can run this file from Node.
import { heure, jourLong } from "./dates.ts";

type Essai = { prenom: string; nom: string; poste: "salle" | "cuisine"; essai_at: string };
type Acces = { jeton: string; canal: string };

const DEUX_HEURES = 2 * 60 * 60 * 1000;

export const dateRappel = (essai_at: string) => new Date(Date.parse(essai_at) - DEUX_HEURES).toISOString();

export const texteRappel = (c: Essai) =>
  `Essai : ${c.prenom} ${c.nom}\nArrivée : ${heure(c.essai_at)}, ${jourLong(c.essai_at)}\nPoste : ${c.poste}`;

/** Without this, a reminder would still leave for a trial that is cancelled or already judged. */
export async function annulerSlack(id: string, { jeton, canal }: Acces) {
  const res = await fetch("https://slack.com/api/chat.deleteScheduledMessage", {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ channel: canal, scheduled_message_id: id }),
  });
  const data = (await res.json()) as { ok: boolean; error?: string };
  if (!data.ok) throw new Error(`Slack a refusé : ${data.error}`);
}

/** Sends at the given date, or right away when there is no date or it has passed. Returns the message id. */
export async function envoyerSlack(texte: string, quand: string | null, { jeton, canal }: Acces): Promise<string> {
  // Slack refuses a date that is only a few seconds away.
  const programme = quand !== null && Date.parse(quand) > Date.now() + 60_000;
  const res = await fetch(`https://slack.com/api/${programme ? "chat.scheduleMessage" : "chat.postMessage"}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      channel: canal,
      // A typed name must not become a Slack mention or link.
      text: texte.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
      ...(programme && { post_at: Math.floor(Date.parse(quand) / 1000) }),
    }),
  });
  // Slack answers 200 even when it refuses.
  const data = (await res.json()) as { ok: boolean; error?: string; scheduled_message_id?: string; ts?: string };
  if (!data.ok) throw new Error(`Slack a refusé : ${data.error}`);
  return data.scheduled_message_id ?? data.ts!;
}
