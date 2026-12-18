import assert from "node:assert/strict";
import test from "node:test";
import { lireDebrief } from "../lib/debrief.ts";

const oui = { decision: "oui", explication: " Bon rythme ", debut: "2027-01-12", fin: "2027-04-12", heures: "20" };
const lire = (contrat, saisie) => lireDebrief(contrat, (nom) => saisie[nom] ?? "", "2027-01-06");

test("each contract keeps only what it needs", () => {
  const base = { decision: "oui", explication: "Bon rythme", debut: "2027-01-12" };
  assert.deepEqual(lire("CDI", oui).debrief, base);
  assert.deepEqual(lire("CDD", oui).debrief, { ...base, fin: "2027-04-12" });
  assert.deepEqual(lire("extra", oui).debrief, { ...base, fin: "2027-04-12", heures: 20 });
  assert.deepEqual(lire("CDI", { ...oui, decision: "non" }).debrief, { decision: "non", explication: "Bon rythme" });
});

test("a missing or impossible answer is refused", () => {
  assert.match(lire("CDI", { ...oui, decision: "" }).erreur, /oui ou non/);
  assert.match(lire("CDI", { decision: "non", explication: "  " }).erreur, /Explique/);
  assert.match(lire("CDI", { ...oui, debut: "" }).erreur, /début/);
  assert.match(lire("CDI", { ...oui, debut: "2027-01-05" }).erreur, /passée/);
  assert.match(lire("CDD", { ...oui, fin: "" }).erreur, /fin/);
  assert.match(lire("CDD", { ...oui, fin: "2027-01-11" }).erreur, /avant/);
  for (const heures of ["", "0", "49", "abc"]) assert.match(lire("extra", { ...oui, heures }).erreur, /heures/);
  assert.ok(lire("extra", { ...oui, fin: "2027-01-12" }).debrief);
});
