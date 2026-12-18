import assert from "node:assert/strict";
import test from "node:test";
import { dateRappel, envoyerSlack, texteRappel } from "../lib/slack.ts";

const essai = { prenom: "Lucas", nom: "Martin", poste: "cuisine", essai_at: "2027-01-06T16:30:00.000Z" };
const acces = { jeton: "x", canal: "C1" };

test("the reminder gives the name, the Paris arrival time and the role, 2 hours before", () => {
  assert.equal(texteRappel(essai), "Essai : Lucas Martin\nArrivée : 17:30, mercredi 6 janvier 2027\nPoste : cuisine");
  assert.equal(dateRappel(essai.essai_at), "2027-01-06T14:30:00.000Z");
});

test("a future reminder is scheduled, a late one leaves at once, a refusal is an error", async (t) => {
  const appels = [];
  let reponse = { ok: true, scheduled_message_id: "Q1" };
  t.mock.method(globalThis, "fetch", async (url, { body }) => {
    appels.push([url.split("/").pop(), JSON.parse(body)]);
    return Response.json(reponse);
  });
  const demain = new Date(Date.now() + 86_400_000).toISOString();
  assert.equal(await envoyerSlack("<!channel> & co", demain, acces), "Q1");
  assert.equal(appels[0][0], "chat.scheduleMessage");
  assert.equal(appels[0][1].text, "&lt;!channel&gt; &amp; co");
  assert.equal(appels[0][1].post_at, Math.floor(Date.parse(demain) / 1000));

  reponse = { ok: true, ts: "1.2" };
  assert.equal(await envoyerSlack("a", new Date(Date.now() - 1000).toISOString(), acces), "1.2");
  assert.equal(appels[1][0], "chat.postMessage");
  assert.equal("post_at" in appels[1][1], false);

  reponse = { ok: false, error: "not_in_channel" };
  await assert.rejects(envoyerSlack("a", null, acces), /not_in_channel/);
});
